const unique = (items) => [...new Set(items)];

const cloneSections = (sections) => sections.map((section) => ({ ...section, content: [...section.content] }));

export class MissingKeywordInjectionStrategy {
  async apply({ currentVersion, analysis }) {
    const sections = cloneSections(currentVersion.renderedSections);
    const skillsSection = sections.find((section) => section.key === "skills");
    const existingText = sections.flatMap((section) => section.content).join(" ").toLowerCase();
    const missingSkills = unique(
      [...(analysis.extracted.requiredSkills || []), ...(analysis.extracted.tools || [])].filter(
        (skill) => !existingText.includes(skill.toLowerCase())
      )
    );

    if (skillsSection && missingSkills.length) {
      skillsSection.content.push(`Relevant tools: ${missingSkills.join(", ")}`);
    }

    return {
      resumeVersion: {
        ...currentVersion,
        renderedSections: sections,
        missingSkills
      },
      suggestions: missingSkills.length
        ? [`Add evidence-backed references for: ${missingSkills.join(", ")}`]
        : []
    };
  }
}

export class SectionReorderingStrategy {
  async apply({ currentVersion, analysis }) {
    const sections = cloneSections(currentVersion.renderedSections);
    const experienceHeavyRole =
      (analysis.targetRole || "").toLowerCase().includes("senior") ||
      (analysis.extracted.experienceRequirements || []).some((entry) => /\b(5|6|7|8|9|10)\+?\b/.test(entry));

    const orderedKeys = experienceHeavyRole
      ? ["summary", "skills", "experience", "projects", "education", "certifications"]
      : ["summary", "projects", "experience", "skills", "education", "certifications"];

    sections.forEach((section) => {
      section.order = orderedKeys.indexOf(section.key) >= 0 ? orderedKeys.indexOf(section.key) : 999;
    });
    sections.sort((left, right) => left.order - right.order);

    return {
      resumeVersion: {
        ...currentVersion,
        renderedSections: sections
      },
      suggestions: ["Reordered sections to match role expectations and recruiter scan order."]
    };
  }
}

export class AchievementStrengtheningStrategy {
  async apply({ currentVersion, analysis, textGenerationProvider }) {
    const sections = cloneSections(currentVersion.renderedSections);
    const experienceSection = sections.find((section) => section.key === "experience");
    const firstVerb = (analysis.extracted.actionVerbs || [])[0] || "Delivered";

    if (!experienceSection) {
      return { resumeVersion: currentVersion, suggestions: [] };
    }

    experienceSection.content = await Promise.all(
      experienceSection.content.map(async (bullet) => {
        if (/\b(improved|built|designed|delivered|optimized)\b/i.test(bullet)) {
          return bullet;
        }

        return textGenerationProvider.rewrite(bullet, {
          actionVerb: firstVerb.charAt(0).toUpperCase() + firstVerb.slice(1),
          result: "clear business impact"
        });
      })
    );

    return {
      resumeVersion: {
        ...currentVersion,
        renderedSections: sections
      },
      suggestions: ["Strengthened experience bullets using action-oriented phrasing."]
    };
  }
}
