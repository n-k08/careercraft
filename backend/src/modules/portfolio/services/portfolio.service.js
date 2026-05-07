import { DomainEvent } from "../../../shared/domain/domain-event.js";
import { AppError } from "../../../shared/http/errors.js";
import { PortfolioBuilder } from "../builders/portfolio.builder.js";

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export class PortfolioService {
  constructor({ portfolioRepository, resumeRepository, eventBus }) {
    this.portfolioRepository = portfolioRepository;
    this.resumeRepository = resumeRepository;
    this.eventBus = eventBus;
  }

  async createPortfolio({ userId, resumeVersionId, theme = "graphite" }) {
    const resumeVersion = await this.resumeRepository.findVersionById(resumeVersionId);

    if (!resumeVersion || String(resumeVersion.userId) !== String(userId)) {
      throw new AppError("Resume version not found", 404);
    }

    const getSection = (key) => resumeVersion.renderedSections.find((section) => section.key === key);

    const summary = getSection("summary");
    const experience = getSection("experience");
    const projects = getSection("projects");

    const builder = new PortfolioBuilder()
      .withTheme(theme)
      .withHero({
        headline: resumeVersion.versionLabel,
        summary: summary?.content?.join(" ") || "AI-generated professional profile"
      })
      .withExperiences((experience?.content || []).map((item) => ({ highlight: item })))
      .withProjects((projects?.content || []).map((item) => ({ title: item })))
      .withSocialLinks([]);

    const portfolio = await this.portfolioRepository.create({
      userId,
      resumeVersionId,
      slug: `${slugify(resumeVersion.versionLabel)}-${Date.now()}`,
      ...builder.build()
    });

    await this.eventBus.publish(
      new DomainEvent("portfolio.generated", {
        userId,
        portfolioId: portfolio._id,
        resumeVersionId
      })
    );

    return portfolio;
  }

  async getBySlug(slug) {
    const portfolio = await this.portfolioRepository.findPublishedBySlug(slug);

    if (!portfolio) {
      throw new AppError("Portfolio not found", 404);
    }

    return portfolio;
  }

  async publish({ portfolioId, userId }) {
    const portfolio = await this.portfolioRepository.publish(portfolioId, userId);

    if (!portfolio) {
      throw new AppError("Portfolio not found", 404);
    }

    await this.eventBus.publish(
      new DomainEvent("portfolio.published", {
        userId,
        portfolioId: portfolio._id
      })
    );

    return portfolio;
  }
}
