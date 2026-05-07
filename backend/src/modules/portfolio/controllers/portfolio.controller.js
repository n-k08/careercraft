import { BaseController } from "../../../shared/http/base-controller.js";
import { asyncHandler } from "../../../shared/http/async-handler.js";

export class PortfolioController extends BaseController {
  constructor(portfolioService) {
    super();
    this.portfolioService = portfolioService;
  }

  create = asyncHandler(async (req, res) => {
    const result = await this.portfolioService.createPortfolio({
      ...req.body,
      userId: req.user.id
    });

    return this.created(res, result);
  });

  getBySlug = asyncHandler(async (req, res) => {
    const result = await this.portfolioService.getBySlug(req.params.slug);
    return this.ok(res, result);
  });

  publish = asyncHandler(async (req, res) => {
    const result = await this.portfolioService.publish({
      portfolioId: req.params.portfolioId,
      userId: req.user.id
    });

    return this.ok(res, result);
  });
}
