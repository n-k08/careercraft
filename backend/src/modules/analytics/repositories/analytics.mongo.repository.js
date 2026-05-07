import { AbstractRepository } from "../../../shared/repositories/abstract.repository.js";
import { AnalyticsSnapshotModel } from "../../../database/models/index.js";

export class AnalyticsMongoRepository extends AbstractRepository {
  async create(data) {
    return AnalyticsSnapshotModel.create(data);
  }

  async listByUser(userId, limit = 20) {
    return AnalyticsSnapshotModel.find({ userId }).sort({ createdAt: -1 }).limit(limit).lean();
  }

  async listByResume(resumeId) {
    return AnalyticsSnapshotModel.find({ resumeId }).sort({ createdAt: 1 }).lean();
  }
}
