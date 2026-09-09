import { BaseController } from "../../../shared/http/base-controller.js";
import { asyncHandler } from "../../../shared/http/async-handler.js";

export class ResumeController extends BaseController {
  constructor(resumeService) {
    super();
    this.resumeService = resumeService;
  }

  create = asyncHandler(async (req, res) => {
    const result = await this.resumeService.createResume({
      ...req.body,
      userId: req.user.id
    });

    return this.created(res, result);
  });

  generateDraft = asyncHandler(async (req, res) => {
    const result = await this.resumeService.generateResumeDraft(req.body);
    return this.ok(res, result);
  });

  list = asyncHandler(async (req, res) => {
    const result = await this.resumeService.listResumes(req.user.id);
    return this.ok(res, result);
  });

  getById = asyncHandler(async (req, res) => {
    const result = await this.resumeService.getResume(req.params.resumeId, req.user.id);
    return this.ok(res, result);
  });

  update = asyncHandler(async (req, res) => {
    const result = await this.resumeService.updateResume(req.params.resumeId, req.user.id, req.body);
    return this.ok(res, result);
  });

  delete = asyncHandler(async (req, res) => {
    const result = await this.resumeService.deleteResume(req.params.resumeId, req.user.id);
    return this.ok(res, result);
  });

  getVersions = asyncHandler(async (req, res) => {
    const result = await this.resumeService.getVersions(req.params.resumeId, req.user.id);
    return this.ok(res, result);
  });
}
