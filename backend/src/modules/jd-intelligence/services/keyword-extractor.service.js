const uniq = (items) => [...new Set(items)];

const skillLexicon = [
  "javascript",
  "typescript",
  "node.js",
  "node",
  "react",
  "mongodb",
  "postgresql",
  "redis",
  "docker",
  "kubernetes",
  "aws",
  "azure",
  "gcp",
  "python",
  "java",
  "system design",
  "microservices",
  "rest",
  "graphql",
  "ci/cd"
];

const toolLexicon = ["jira", "figma", "git", "github", "gitlab", "terraform", "jenkins", "kafka", "sqs"];
const actionVerbLexicon = ["built", "designed", "implemented", "optimized", "led", "delivered", "scaled", "automated"];

export class KeywordExtractorService {
  normalize(text) {
    return (text || "")
      .toLowerCase()
      .replace(/[^a-z0-9+#.\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  extract(text) {
    const normalizedText = this.normalize(text);

    const requiredSkills = skillLexicon.filter((skill) => normalizedText.includes(skill));
    const tools = toolLexicon.filter((tool) => normalizedText.includes(tool));
    const actionVerbs = actionVerbLexicon.filter((verb) => normalizedText.includes(verb));
    const experienceRequirements = uniq(normalizedText.match(/\d+\+?\s+years?[^.]{0,40}/g) || []);
    const responsibilities = uniq(
      normalizedText
        .split(".")
        .filter((sentence) => /(build|design|lead|manage|develop|optimize|scale)/.test(sentence))
        .slice(0, 6)
    );

    return {
      normalizedText,
      requiredSkills,
      tools,
      experienceRequirements,
      actionVerbs,
      responsibilities,
      targetRole: this.inferTargetRole(normalizedText)
    };
  }

  inferTargetRole(normalizedText) {
    if (normalizedText.includes("senior")) {
      return "Senior Software Engineer";
    }

    if (normalizedText.includes("frontend")) {
      return "Frontend Engineer";
    }

    if (normalizedText.includes("backend")) {
      return "Backend Engineer";
    }

    return "Software Engineer";
  }
}
