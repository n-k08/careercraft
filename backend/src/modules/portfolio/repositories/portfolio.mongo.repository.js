import { AbstractRepository } from "../../../shared/repositories/abstract.repository.js";
import { PortfolioModel } from "../../../database/models/index.js";

export class PortfolioMongoRepository extends AbstractRepository {
  async create(data) {
    return PortfolioModel.create(data);
  }

  async findPublishedBySlug(slug) {
    return PortfolioModel.findOne({ slug, publishedAt: { $ne: null } }).lean();
  }

  async publish(portfolioId, userId) {
    return PortfolioModel.findOneAndUpdate(
      { _id: portfolioId, userId },
      { publishedAt: new Date() },
      { new: true }
    ).lean();
  }
}
