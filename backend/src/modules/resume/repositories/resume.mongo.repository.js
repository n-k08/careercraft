import { AbstractRepository } from "../../../shared/repositories/abstract.repository.js";
import { ResumeModel, ResumeVersionModel } from "../../../database/models/index.js";

export class ResumeMongoRepository extends AbstractRepository {
  async createResume(data) {
    return ResumeModel.create(data);
  }

  async updateResume(resumeId, userId, data) {
    return ResumeModel.findOneAndUpdate({ _id: resumeId, userId }, data, { new: true }).lean();
  }

  async deleteResume(resumeId, userId) {
    const resume = await ResumeModel.findOneAndDelete({ _id: resumeId, userId }).lean();

    if (resume) {
      await ResumeVersionModel.deleteMany({ resumeId, userId });
    }

    return resume;
  }

  async listByUser(userId) {
    return ResumeModel.find({ userId }).sort({ updatedAt: -1 }).lean();
  }

  async findById(resumeId, userId) {
    return ResumeModel.findOne({ _id: resumeId, userId }).lean();
  }

  async createVersion(data) {
    return ResumeVersionModel.create(data);
  }

  async listVersions(resumeId, userId) {
    return ResumeVersionModel.find({ resumeId, userId }).sort({ createdAt: -1 }).lean();
  }

  async findVersionById(versionId) {
    return ResumeVersionModel.findById(versionId).lean();
  }

  async setActiveVersion(resumeId, activeVersionId) {
    return ResumeModel.findByIdAndUpdate(resumeId, { activeVersionId }, { new: true }).lean();
  }

  async findByIdWithActiveVersion(resumeId, userId) {
    const resume = await ResumeModel.findOne({ _id: resumeId, userId }).lean();

    if (!resume) {
      return null;
    }

    const activeVersionId = resume.activeVersionId;
    const activeVersion = activeVersionId
      ? await ResumeVersionModel.findById(activeVersionId).lean()
      : null;

    return {
      ...resume,
      activeVersion
    };
  }
}
