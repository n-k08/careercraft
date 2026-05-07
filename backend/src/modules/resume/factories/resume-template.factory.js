import { AppError } from "../../../shared/http/errors.js";

class BaseResumeTemplate {
  constructor(sectionOrder) {
    this.sectionOrder = sectionOrder;
  }

  buildSections(sections = []) {
    return sections
      .map((section) => ({
        ...section,
        order: this.sectionOrder.indexOf(section.key) >= 0 ? this.sectionOrder.indexOf(section.key) : 999
      }))
      .sort((left, right) => left.order - right.order);
  }
}

class ClassicResumeTemplate extends BaseResumeTemplate {
  constructor() {
    super(["summary", "skills", "experience", "projects", "education", "certifications"]);
  }
}

class ModernResumeTemplate extends BaseResumeTemplate {
  constructor() {
    super(["summary", "projects", "experience", "skills", "education", "certifications"]);
  }
}

class ExecutiveResumeTemplate extends BaseResumeTemplate {
  constructor() {
    super(["summary", "skills", "achievements", "experience", "education", "board_roles"]);
  }
}

export class ResumeTemplateFactory {
  constructor() {
    this.templates = {
      classic: new ClassicResumeTemplate(),
      modern: new ModernResumeTemplate(),
      executive: new ExecutiveResumeTemplate()
    };
  }

  create(templateKey) {
    const template = this.templates[templateKey];

    if (!template) {
      throw new AppError(`Unsupported resume template: ${templateKey}`, 400);
    }

    return template;
  }
}
