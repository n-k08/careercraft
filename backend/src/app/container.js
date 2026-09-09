import { AppError } from "../shared/http/errors.js";
import { env } from "../config/env.js";
import { InMemoryEventBus } from "../shared/events/in-memory-event-bus.js";
import { HeuristicEmbeddingProvider, RuleBasedTextGenerationProvider } from "../modules/ai-engine/services/heuristic-ai.service.js";
import { OpenAiCompatibleTextGenerationProvider } from "../modules/ai-engine/providers/openai-compatible-text-generation.provider.js";
import { UserMongoRepository } from "../modules/auth/repositories/user.mongo.repository.js";
import { PasswordService } from "../modules/auth/services/password.service.js";
import { TokenService } from "../modules/auth/services/token.service.js";
import { AuthService } from "../modules/auth/services/auth.service.js";
import { AuthController } from "../modules/auth/controllers/auth.controller.js";
import { createAuthMiddleware } from "../modules/auth/middleware/auth.middleware.js";
import { ResumeMongoRepository } from "../modules/resume/repositories/resume.mongo.repository.js";
import { ResumeTemplateFactory } from "../modules/resume/factories/resume-template.factory.js";
import { ResumeService } from "../modules/resume/services/resume.service.js";
import { ResumeController } from "../modules/resume/controllers/resume.controller.js";
import { JobDescriptionMongoRepository } from "../modules/jd-intelligence/repositories/job-description.mongo.repository.js";
import { JobDescriptionSourceService } from "../modules/jd-intelligence/services/job-description-source.service.js";
import { KeywordExtractorService } from "../modules/jd-intelligence/services/keyword-extractor.service.js";
import { AtsOptimizationService } from "../modules/jd-intelligence/services/ats-optimization.service.js";
import { KeywordOverlapScoringStrategy, SemanticSimilarityScoringStrategy } from "../modules/jd-intelligence/strategies/scoring-strategies.js";
import { AchievementStrengtheningStrategy, MissingKeywordInjectionStrategy, SectionReorderingStrategy } from "../modules/jd-intelligence/strategies/optimization-strategies.js";
import { JdIntelligenceService } from "../modules/jd-intelligence/services/jd-intelligence.service.js";
import { JdIntelligenceController } from "../modules/jd-intelligence/controllers/jd-intelligence.controller.js";
import { PortfolioMongoRepository } from "../modules/portfolio/repositories/portfolio.mongo.repository.js";
import { PortfolioService } from "../modules/portfolio/services/portfolio.service.js";
import { PortfolioController } from "../modules/portfolio/controllers/portfolio.controller.js";
import { AnalyticsMongoRepository } from "../modules/analytics/repositories/analytics.mongo.repository.js";
import { AnalyticsService } from "../modules/analytics/services/analytics.service.js";
import { AnalyticsController } from "../modules/analytics/controllers/analytics.controller.js";
import { NotificationService } from "../modules/notifications/services/notification.service.js";
import { EmailNotificationObserver, InAppNotificationObserver } from "../modules/notifications/observers/notification.observers.js";

export const createContainer = () => {
  const eventBus = new InMemoryEventBus();

  const userRepository = new UserMongoRepository();
  const resumeRepository = new ResumeMongoRepository();
  const jobDescriptionRepository = new JobDescriptionMongoRepository();
  const portfolioRepository = new PortfolioMongoRepository();
  const analyticsRepository = new AnalyticsMongoRepository();

  const passwordService = new PasswordService();
  const tokenService = new TokenService();

  const embeddingProvider = new HeuristicEmbeddingProvider();
  const textGenerationProvider = env.llmApiKey
    ? new OpenAiCompatibleTextGenerationProvider({
        apiKey: env.llmApiKey,
        baseUrl: env.llmBaseUrl,
        model: env.llmModel
      })
    : new RuleBasedTextGenerationProvider();

  const authService = new AuthService({
    userRepository,
    passwordService,
    tokenService
  });

  const resumeService = new ResumeService({
    resumeRepository,
    templateFactory: new ResumeTemplateFactory(),
    textGenerationProvider,
    eventBus
  });

  const keywordExtractor = new KeywordExtractorService();
  const sourceService = new JobDescriptionSourceService();
  const atsOptimizationService = new AtsOptimizationService();

  const jdIntelligenceService = new JdIntelligenceService({
    jobDescriptionRepository,
    resumeRepository,
    embeddingProvider,
    textGenerationProvider,
    keywordExtractor,
    sourceService,
    atsOptimizationService,
    scoringStrategies: [
      new KeywordOverlapScoringStrategy(),
      new SemanticSimilarityScoringStrategy()
    ],
    optimizationStrategies: [
      new MissingKeywordInjectionStrategy(),
      new SectionReorderingStrategy(),
      new AchievementStrengtheningStrategy()
    ],
    eventBus
  });

  const portfolioService = new PortfolioService({
    portfolioRepository,
    resumeRepository,
    eventBus
  });

  const analyticsService = new AnalyticsService({
    analyticsRepository
  });

  const notificationService = new NotificationService();

  eventBus.subscribe("resume.optimized", new EmailNotificationObserver(notificationService));
  eventBus.subscribe("resume.optimized", new InAppNotificationObserver(notificationService));
  eventBus.subscribe("portfolio.generated", new InAppNotificationObserver(notificationService));
  eventBus.subscribe("resume.optimized", {
    update: async (event) => analyticsService.captureOptimizationSnapshot(event.payload)
  });

  const authController = new AuthController(authService);
  const resumeController = new ResumeController(resumeService);
  const jdIntelligenceController = new JdIntelligenceController(jdIntelligenceService);
  const portfolioController = new PortfolioController(portfolioService);
  const analyticsController = new AnalyticsController(analyticsService);

  return {
    authController,
    resumeController,
    jdIntelligenceController,
    portfolioController,
    analyticsController,
    authMiddleware: createAuthMiddleware(tokenService, userRepository),
    eventBus,
    AppError
  };
};
