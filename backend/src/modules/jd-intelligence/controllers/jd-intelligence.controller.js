import { BaseController } from "../../../shared/http/base-controller.js";
import { asyncHandler } from "../../../shared/http/async-handler.js";

export class JdIntelligenceController extends BaseController {
  constructor(jdIntelligenceService) {
    super();
    this.jdIntelligenceService = jdIntelligenceService;
  }

  analyze = asyncHandler(async (req, res) => {
    const result = await this.jdIntelligenceService.analyze({
      ...req.body,
      userId: req.user.id
    });

    return this.created(res, result);
  });

  optimize = asyncHandler(async (req, res) => {
    const result = await this.jdIntelligenceService.optimizeResume({
      ...req.body,
      userId: req.user.id
    });

    return this.created(res, result);
  });

  getById = asyncHandler(async (req, res) => {
    const result = await this.jdIntelligenceService.getAnalysis(req.params.analysisId, req.user.id);
    return this.ok(res, result);
  });
}
