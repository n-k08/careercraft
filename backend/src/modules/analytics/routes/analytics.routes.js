import { Router } from "express";

export const createAnalyticsRouter = ({ analyticsController, authMiddleware }) => {
  const router = Router();

  router.use(authMiddleware);
  router.get("/dashboard", analyticsController.dashboard);
  router.get("/resumes/:resumeId/trends", analyticsController.resumeTrends);

  return router;
};
