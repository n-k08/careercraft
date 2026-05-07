import jwt from "jsonwebtoken";
import { env } from "../../../config/env.js";

export class TokenService {
  sign(user) {
    return jwt.sign(
      {
        sub: user._id || user.id,
        email: user.email,
        role: user.role
      },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );
  }

  verify(token) {
    return jwt.verify(token, env.jwtSecret);
  }
}
