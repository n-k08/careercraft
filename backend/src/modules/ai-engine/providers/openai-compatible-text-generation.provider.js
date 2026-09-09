import { AppError } from "../../../shared/http/errors.js";
import { TextGenerationProvider } from "./text-generation.provider.js";

const sectionKeys = ["summary", "skills", "experience", "projects", "education"];

const extractJsonObject = (value) => {
  const text = String(value || "").trim();

  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new AppError("The LLM response did not contain valid JSON.", 502);
    }

    return JSON.parse(match[0]);
  }
};

const normalizeContent = (content) => {
  if (Array.isArray(content)) {
    return content.map((item) => String(item).trim()).filter(Boolean);
  }

  return String(content || "")
    .split(/\r?\n/)
    .map((item) => item.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);
};

const normalizeResumeDraft = (draft, fallback = {}) => {
  const sections = Array.isArray(draft.sections) ? draft.sections : [];
  const normalizedSections = sections
    .map((section) => ({
      key: String(section.key || "").trim().toLowerCase(),
      title: String(section.title || "").trim(),
      content: normalizeContent(section.content)
    }))
    .filter((section) => sectionKeys.includes(section.key) && section.content.length)
    .map((section) => ({
      ...section,
      title: section.title || section.key.charAt(0).toUpperCase() + section.key.slice(1)
    }));

  if (!normalizedSections.length) {
    throw new AppError("The LLM response did not include resume sections.", 502);
  }

  return {
    title: String(draft.title || fallback.title || "Generated Resume").trim(),
    templateKey: String(draft.templateKey || fallback.templateKey || "modern").trim(),
    sections: normalizedSections,
    tags: normalizeContent(draft.tags).slice(0, 8)
  };
};

export class OpenAiCompatibleTextGenerationProvider extends TextGenerationProvider {
  constructor({ apiKey, baseUrl, model }) {
    super();
    this.apiKey = apiKey;
    this.baseUrl = this.normalizeBaseUrl(baseUrl);
    this.model = model;
  }

  normalizeBaseUrl(baseUrl) {
    const normalized = String(baseUrl || "https://api.openai.com/v1").replace(/\/+$/, "");

    if (normalized === "https://platform.openai.com") {
      return "https://api.openai.com/v1";
    }

    return normalized.endsWith("/v1") ? normalized : `${normalized}/v1`;
  }

  async rewrite(prompt, context = {}) {
    const result = await this.completeJson({
      messages: [
        {
          role: "system",
          content: "Rewrite the user's resume bullet as concise JSON: {\"bullet\":\"...\"}."
        },
        {
          role: "user",
          content: JSON.stringify({ prompt, context })
        }
      ]
    });

    return String(result.bullet || prompt).trim();
  }

  async generateResumeDraft(input = {}) {
    const result = await this.completeJson({
      messages: [
        {
          role: "system",
          content:
            "You are a resume writer. Return only JSON with title, templateKey, tags, and sections. Sections must use keys summary, skills, experience, projects, education. Each section content must be an array of concise ATS-friendly lines. Do not invent employers, degrees, dates, certifications, metrics, or tools that the user did not provide."
        },
        {
          role: "user",
          content: JSON.stringify(input)
        }
      ]
    });

    return normalizeResumeDraft(result, input);
  }

  async completeJson({ messages }) {
    if (!this.apiKey) {
      throw new AppError("LLM_API_KEY is not configured on the backend.", 503);
    }

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: 0.3,
        response_format: { type: "json_object" }
      })
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      const providerMessage =
        payload?.error?.code === "insufficient_quota"
          ? "LLM quota exceeded. Check API billing or use another key."
          : payload?.error?.message || response.statusText || "Provider returned an error.";
      throw new AppError(`LLM request failed: ${providerMessage}`, 502, payload?.error || payload);
    }

    const content = payload?.choices?.[0]?.message?.content;
    return extractJsonObject(content);
  }
}
