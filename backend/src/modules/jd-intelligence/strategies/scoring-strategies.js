const tokenize = (text) =>
  (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const cosineSimilarity = (left, right) => {
  const dot = left.reduce((sum, value, index) => sum + value * (right[index] || 0), 0);
  const leftMagnitude = Math.sqrt(left.reduce((sum, value) => sum + value * value, 0));
  const rightMagnitude = Math.sqrt(right.reduce((sum, value) => sum + value * value, 0));

  if (!leftMagnitude || !rightMagnitude) {
    return 0;
  }

  return dot / (leftMagnitude * rightMagnitude);
};

export class KeywordOverlapScoringStrategy {
  constructor() {
    this.name = "keywordOverlap";
    this.weight = 0.45;
  }

  async score({ resumeText, analysis }) {
    const normalizedResumeText = tokenize(resumeText).join(" ");
    const requiredTerms = [
      ...(analysis.extracted.requiredSkills || []),
      ...(analysis.extracted.tools || [])
    ].map((term) => term.toLowerCase());

    if (!requiredTerms.length) {
      return { name: this.name, value: 0 };
    }

    const overlapCount = requiredTerms.filter((term) => normalizedResumeText.includes(term)).length;
    return {
      name: this.name,
      value: Math.round((overlapCount / requiredTerms.length) * 100)
    };
  }
}

export class SemanticSimilarityScoringStrategy {
  constructor() {
    this.name = "semanticSimilarity";
    this.weight = 0.55;
  }

  async score({ resumeText, jobText, embeddingProvider }) {
    const resumeVector = await embeddingProvider.embed(resumeText);
    const jobVector = await embeddingProvider.embed(jobText);
    return {
      name: this.name,
      value: Math.round(cosineSimilarity(resumeVector, jobVector) * 100)
    };
  }
}

export const aggregateScores = (strategies, scoreCards) => {
  const totalWeight = strategies.reduce((sum, strategy) => sum + strategy.weight, 0);
  const weighted = strategies.reduce((sum, strategy) => {
    const card = scoreCards.find((item) => item.name === strategy.name);
    return sum + (card?.value || 0) * strategy.weight;
  }, 0);

  return Math.round(weighted / totalWeight);
};
