const standardTitles = {
  summary: "Professional Summary",
  skills: "Core Skills",
  experience: "Professional Experience",
  projects: "Selected Projects",
  education: "Education",
  certifications: "Certifications"
};

export class AtsOptimizationService {
  audit(resumeVersion, analysis) {
    const sections = resumeVersion.renderedSections.map((section) => ({
      ...section,
      title: standardTitles[section.key] || section.title
    }));

    const text = sections.flatMap((section) => section.content).join(" ").toLowerCase();
    const keywords = [...(analysis.extracted.requiredSkills || []), ...(analysis.extracted.tools || [])];
    const matchedKeywords = keywords.filter((keyword) => text.includes(keyword.toLowerCase()));
    const density = keywords.length ? matchedKeywords.length / keywords.length : 0;
    const atsScore = Math.min(100, Math.round(55 + density * 45));

    return {
      resumeVersion: {
        ...resumeVersion,
        renderedSections: sections,
        atsScore
      },
      atsScore
    };
  }
}
