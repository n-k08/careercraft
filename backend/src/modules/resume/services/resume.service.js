import { DomainEvent } from "../../../shared/domain/domain-event.js";
import { AppError } from "../../../shared/http/errors.js";

export class ResumeService {
  constructor({ resumeRepository, templateFactory, textGenerationProvider, eventBus }) {
    this.resumeRepository = resumeRepository;
    this.templateFactory = templateFactory;
    this.textGenerationProvider = textGenerationProvider;
    this.eventBus = eventBus;
  }

  async generateResumeDraft({ title, templateKey = "modern", profileSnapshot = {}, sections = [] }) {
    const sectionMap = Object.fromEntries(
      sections.map((section) => [section.key, (section.content || []).join("\n")])
    );

    const generatedDraft = await this.textGenerationProvider.generateResumeDraft({
      title,
      templateKey,
      profileSnapshot,
      sections: sectionMap
    });

    const template = this.templateFactory.create(generatedDraft.templateKey || templateKey);

    return {
      ...generatedDraft,
      sections: template.buildSections(generatedDraft.sections)
    };
  }

  async createResume({ userId, title, templateKey, profileSnapshot = {}, sections = [], tags = [] }) {
    const template = this.templateFactory.create(templateKey);
    const canonicalSections = template.buildSections(sections);

    const resume = await this.resumeRepository.createResume({
      userId,
      title,
      templateKey,
      profileSnapshot,
      canonicalSections,
      tags
    });

    const initialVersion = await this.resumeRepository.createVersion({
      resumeId: resume._id,
      userId,
      versionLabel: "Base Version",
      source: "base",
      renderedSections: canonicalSections,
      atsScore: 0,
      matchScore: 0,
      missingSkills: [],
      suggestions: []
    });

    await this.resumeRepository.setActiveVersion(resume._id, initialVersion._id);

    await this.eventBus.publish(
      new DomainEvent("resume.created", {
        userId,
        resumeId: resume._id,
        resumeVersionId: initialVersion._id
      })
    );

    return {
      ...resume.toObject(),
      activeVersionId: initialVersion._id
    };
  }

  async listResumes(userId) {
    return this.resumeRepository.listByUser(userId);
  }

  async getResume(resumeId, userId) {
    const resume = await this.resumeRepository.findByIdWithActiveVersion(resumeId, userId);

    if (!resume) {
      throw new AppError("Resume not found", 404);
    }

    return resume;
  }

  async updateResume(resumeId, userId, { title, templateKey, profileSnapshot = {}, sections = [], tags = [] }) {
    const existingResume = await this.resumeRepository.findById(resumeId, userId);

    if (!existingResume) {
      throw new AppError("Resume not found", 404);
    }

    const nextTemplateKey = templateKey || existingResume.templateKey;
    const template = this.templateFactory.create(nextTemplateKey);
    const canonicalSections = template.buildSections(sections.length ? sections : existingResume.canonicalSections);

    const updatedResume = await this.resumeRepository.updateResume(resumeId, userId, {
      title: title?.trim() || existingResume.title,
      templateKey: nextTemplateKey,
      profileSnapshot,
      canonicalSections,
      tags
    });

    const editedVersion = await this.resumeRepository.createVersion({
      resumeId,
      userId,
      versionLabel: "Edited Version",
      source: "base",
      renderedSections: canonicalSections,
      atsScore: 0,
      matchScore: 0,
      missingSkills: [],
      suggestions: []
    });

    await this.resumeRepository.setActiveVersion(resumeId, editedVersion._id);

    await this.eventBus.publish(
      new DomainEvent("resume.updated", {
        userId,
        resumeId,
        resumeVersionId: editedVersion._id
      })
    );

    return {
      ...updatedResume,
      activeVersionId: editedVersion._id,
      activeVersion: editedVersion
    };
  }

  async deleteResume(resumeId, userId) {
    const deletedResume = await this.resumeRepository.deleteResume(resumeId, userId);

    if (!deletedResume) {
      throw new AppError("Resume not found", 404);
    }

    await this.eventBus.publish(
      new DomainEvent("resume.deleted", {
        userId,
        resumeId
      })
    );

    return { deleted: true, resumeId };
  }

  async getVersions(resumeId, userId) {
    return this.resumeRepository.listVersions(resumeId, userId);
  }
}
