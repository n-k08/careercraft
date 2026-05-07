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
}
