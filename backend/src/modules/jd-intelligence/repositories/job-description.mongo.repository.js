import { AbstractRepository } from "../../../shared/repositories/abstract.repository.js";
import { JobAnalysisModel } from "../../../database/models/index.js";

export class JobDescriptionMongoRepository extends AbstractRepository {
  async create(data) {
    return JobAnalysisModel.create(data);
  }

  async findById(id, userId) {
    return JobAnalysisModel.findOne({ _id: id, userId }).lean();
  }
}
