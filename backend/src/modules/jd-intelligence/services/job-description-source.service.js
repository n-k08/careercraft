import { AppError } from "../../../shared/http/errors.js";

const stripHtml = (html) => html.replace(/<[^>]*>/g, " ");

export class JobDescriptionSourceService {
  async load({ text, url }) {
    if (text?.trim()) {
      return {
        sourceType: "text",
        sourceUrl: null,
        rawText: text.trim()
      };
    }

    if (!url) {
      throw new AppError("Either JD text or JD URL is required", 400);
    }

    const response = await fetch(url);

    if (!response.ok) {
      throw new AppError("Unable to fetch job description URL", 400);
    }

    const html = await response.text();

    return {
      sourceType: "url",
      sourceUrl: url,
      rawText: stripHtml(html).replace(/\s+/g, " ").trim()
    };
  }
}
