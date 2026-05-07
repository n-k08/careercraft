import bcrypt from "bcryptjs";

export class PasswordService {
  async hash(password) {
    return bcrypt.hash(password, 12);
  }

  async compare(password, passwordHash) {
    return bcrypt.compare(password, passwordHash);
  }
}
