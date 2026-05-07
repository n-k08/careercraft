import { BaseController } from "../../../shared/http/base-controller.js";
import { asyncHandler } from "../../../shared/http/async-handler.js";

export class AnalyticsController extends BaseController {
  constructor(analyticsService) {
    super();
    this.analyticsService = analyticsService;
  }

  dashboard = asyncHandler(async (req, res) => {
    const result = await this.analyticsService.getDashboard(req.user.id);
    return this.ok(res, result);
  });

  resumeTrends = asyncHandler(async (req, res) => {
    const result = await this.analyticsService.getResumeTrends(req.params.resumeId);
    return this.ok(res, result);
  });
}
