import { Router } from "express";

export const createJdIntelligenceRouter = ({ jdIntelligenceController, authMiddleware }) => {
  const router = Router();

  router.use(authMiddleware);
  router.post("/analyze", jdIntelligenceController.analyze);
  router.post("/optimize", jdIntelligenceController.optimize);
  router.get("/:analysisId", jdIntelligenceController.getById);

  return router;
};
