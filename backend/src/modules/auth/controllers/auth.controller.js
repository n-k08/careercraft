import { BaseController } from "../../../shared/http/base-controller.js";
import { asyncHandler } from "../../../shared/http/async-handler.js";

export class AuthController extends BaseController {
  constructor(authService) {
    super();
    this.authService = authService;
  }

  register = asyncHandler(async (req, res) => {
    const result = await this.authService.register(req.body);
    return this.created(res, result);
  });

  login = asyncHandler(async (req, res) => {
    const result = await this.authService.login(req.body);
    return this.ok(res, result);
  });

  me = asyncHandler(async (req, res) => {
    const result = await this.authService.getProfile(req.user.id);
    return this.ok(res, result);
  });
}
