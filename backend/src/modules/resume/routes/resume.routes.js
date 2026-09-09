import { Router } from "express";

export const createResumeRouter = ({ resumeController, authMiddleware }) => {
  const router = Router();

  router.use(authMiddleware);
  router.post("/generate", resumeController.generateDraft);
  router.post("/", resumeController.create);
  router.get("/", resumeController.list);
  router.get("/:resumeId", resumeController.getById);
  router.put("/:resumeId", resumeController.update);
  router.delete("/:resumeId", resumeController.delete);
  router.get("/:resumeId/versions", resumeController.getVersions);

  return router;
};
