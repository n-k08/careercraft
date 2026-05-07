import { AbstractRepository } from "../../../shared/repositories/abstract.repository.js";
import { UserModel } from "../../../database/models/index.js";

export class UserMongoRepository extends AbstractRepository {
  async create(data) {
    return UserModel.create(data);
  }

  async findByEmail(email) {
    const user = await UserModel.findOne({ email }).lean();
    return user ? { ...user, id: String(user._id) } : null;
  }

  async findById(id) {
    const user = await UserModel.findById(id).lean();
    return user ? { ...user, id: String(user._id) } : null;
  }
}
