import { Router } from "express";

export const createPortfolioRouter = ({ portfolioController, authMiddleware }) => {
  const router = Router();

  router.get("/:slug", portfolioController.getBySlug);
  router.use(authMiddleware);
  router.post("/", portfolioController.create);
  router.post("/:portfolioId/publish", portfolioController.publish);

  return router;
};
