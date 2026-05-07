import { AppError } from "../../../shared/http/errors.js";

const toPublicUser = (user) => {
  const normalizedUser = typeof user?.toObject === "function" ? user.toObject() : user;

  if (!normalizedUser) {
    return null;
  }

  const { passwordHash, __v, ...safeUser } = normalizedUser;

  return {
    ...safeUser,
    id: safeUser.id || String(safeUser._id)
  };
};

export class AuthService {
  constructor({ userRepository, passwordService, tokenService }) {
    this.userRepository = userRepository;
    this.passwordService = passwordService;
    this.tokenService = tokenService;
  }

  async register({ email, password, fullName }) {
    const existingUser = await this.userRepository.findByEmail(email);

    if (existingUser) {
      throw new AppError("User already exists", 409);
    }

    const passwordHash = await this.passwordService.hash(password);
    const user = await this.userRepository.create({
      email,
      passwordHash,
      fullName,
      role: "candidate"
    });

    return {
      user: toPublicUser(user),
      accessToken: this.tokenService.sign(user)
    };
  }

  async login({ email, password }) {
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      throw new AppError("Invalid credentials", 401);
    }

    const isValid = await this.passwordService.compare(password, user.passwordHash);

    if (!isValid) {
      throw new AppError("Invalid credentials", 401);
    }

    return {
      user: toPublicUser(user),
      accessToken: this.tokenService.sign(user)
    };
  }

  async getProfile(userId) {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return toPublicUser(user);
  }
}
