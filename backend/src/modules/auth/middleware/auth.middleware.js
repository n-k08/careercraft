import { AppError } from "../../../shared/http/errors.js";

export const createAuthMiddleware = (tokenService, userRepository) => {
  return async (req, _res, next) => {
    try {
      const authorization = req.headers.authorization || "";
      const token = authorization.replace("Bearer ", "").trim();

      if (!token) {
        throw new AppError("Authentication token is required", 401);
      }

      const payload = tokenService.verify(token);
      const user = await userRepository.findById(payload.sub);

      if (!user) {
        throw new AppError("User not found", 401);
      }

      req.user = {
        id: user.id || String(user._id),
        role: user.role,
        email: user.email
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};
