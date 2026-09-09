import { EmbeddingProvider } from "../providers/embedding.provider.js";
import { TextGenerationProvider } from "../providers/text-generation.provider.js";

const tokenize = (text) =>
  (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

export class HeuristicEmbeddingProvider extends EmbeddingProvider {
  async embed(text) {
    const vector = new Array(64).fill(0);

    for (const token of tokenize(text)) {
      const hash = [...token].reduce((sum, char) => sum + char.charCodeAt(0), 0);
      vector[hash % vector.length] += 1;
    }

    return vector;
  }
}

export class RuleBasedTextGenerationProvider extends TextGenerationProvider {
  async rewrite(prompt, context = {}) {
    const actionVerb = context.actionVerb || "Delivered";
    const result = context.result || "measurable business impact";
    return `${actionVerb} ${prompt.trim()} to drive ${result}.`;
  }

  async generateResumeDraft(input = {}) {
    const title = String(input.title || "Professional Resume").trim();
    const rawSections = input.sections || {};
    const toLines = (value) =>
      String(value || "")
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean);

    const skills = toLines(rawSections.skills || input.skills);
    const experience = toLines(rawSections.experience || input.experience).map((item) =>
      item.match(/^(Led|Built|Created|Delivered|Improved|Developed)\b/i)
        ? item
        : `Delivered ${item} with clear ownership and measurable impact.`
    );

    return {
      title,
      templateKey: input.templateKey || "modern",
      sections: [
        {
          key: "summary",
          title: "Summary",
          content: toLines(rawSections.summary || input.summary).length
            ? toLines(rawSections.summary || input.summary).slice(0, 3)
            : [`${title} with experience building reliable products and collaborating across teams.`]
        },
        {
          key: "skills",
          title: "Skills",
          content: skills.length ? skills : ["Communication", "Problem Solving", "Agile Delivery"]
        },
        {
          key: "experience",
          title: "Experience",
          content: experience.length ? experience : ["Delivered production-ready features across planning, implementation, and release."]
        },
        {
          key: "projects",
          title: "Projects",
          content: toLines(rawSections.projects || input.projects)
        },
        {
          key: "education",
          title: "Education",
          content: toLines(rawSections.education || input.education)
        }
      ].filter((section) => section.content.length),
      tags: skills.slice(0, 8)
    };
  }
}
