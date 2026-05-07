import { DomainEvent } from "../../../shared/domain/domain-event.js";
import { AppError } from "../../../shared/http/errors.js";
import { aggregateScores } from "../strategies/scoring-strategies.js";

const flattenSections = (sections = []) => sections.flatMap((section) => section.content || []).join(" ");
const unique = (items) => [...new Set(items)];

export class JdIntelligenceService {
  constructor({
    jobDescriptionRepository,
    resumeRepository,
    embeddingProvider,
    textGenerationProvider,
    keywordExtractor,
    sourceService,
    atsOptimizationService,
    scoringStrategies,
    optimizationStrategies,
    eventBus
  }) {
    this.jobDescriptionRepository = jobDescriptionRepository;
    this.resumeRepository = resumeRepository;
    this.embeddingProvider = embeddingProvider;
    this.textGenerationProvider = textGenerationProvider;
    this.keywordExtractor = keywordExtractor;
    this.sourceService = sourceService;
    this.atsOptimizationService = atsOptimizationService;
    this.scoringStrategies = scoringStrategies;
    this.optimizationStrategies = optimizationStrategies;
    this.eventBus = eventBus;
  }

  async analyze({ userId, resumeId, text, url }) {
    const source = await this.sourceService.load({ text, url });
    const extracted = this.keywordExtractor.extract(source.rawText);
    const analysisBase = {
      userId,
      sourceType: source.sourceType,
      sourceUrl: source.sourceUrl,
      rawText: source.rawText,
      normalizedText: extracted.normalizedText,
      targetRole: extracted.targetRole,
      extracted: {
        requiredSkills: extracted.requiredSkills,
        tools: extracted.tools,
        experienceRequirements: extracted.experienceRequirements,
        actionVerbs: extracted.actionVerbs,
        responsibilities: extracted.responsibilities
      },
      scoring: {
        semanticScore: 0,
        keywordOverlapScore: 0,
        atsScore: 0,
        overallMatchScore: 0
      },
      missingSkills: []
    };

    if (!resumeId) {
      return this.jobDescriptionRepository.create(analysisBase);
    }

    const resume = await this.resumeRepository.findByIdWithActiveVersion(resumeId, userId);

    if (!resume?.activeVersion) {
      throw new AppError("Resume with active version not found", 404);
    }

    const resumeText = flattenSections(resume.activeVersion.renderedSections);
    const scoreCards = await Promise.all(
      this.scoringStrategies.map((strategy) =>
        strategy.score({
          resumeText,
          jobText: source.rawText,
          analysis: analysisBase,
          embeddingProvider: this.embeddingProvider
        })
      )
    );

    const keywordOverlapScore = scoreCards.find((item) => item.name === "keywordOverlap")?.value || 0;
    const semanticScore = scoreCards.find((item) => item.name === "semanticSimilarity")?.value || 0;
    const missingSkills = unique(
      [...extracted.requiredSkills, ...extracted.tools].filter(
        (skill) => !resumeText.toLowerCase().includes(skill.toLowerCase())
      )
    );

    const atsAudit = this.atsOptimizationService.audit(resume.activeVersion, analysisBase);
    const overallMatchScore = aggregateScores(this.scoringStrategies, scoreCards);

    return this.jobDescriptionRepository.create({
      ...analysisBase,
      scoring: {
        semanticScore,
        keywordOverlapScore,
        atsScore: atsAudit.atsScore,
        overallMatchScore
      },
      missingSkills
    });
  }

  async getAnalysis(analysisId, userId) {
    const analysis = await this.jobDescriptionRepository.findById(analysisId, userId);

    if (!analysis) {
      throw new AppError("JD analysis not found", 404);
    }

    return analysis;
  }

  async optimizeResume({ userId, resumeId, text, url, versionLabel }) {
    const analysis = await this.analyze({ userId, resumeId, text, url });
    const resume = await this.resumeRepository.findByIdWithActiveVersion(resumeId, userId);

    if (!resume?.activeVersion) {
      throw new AppError("Resume with active version not found", 404);
    }

    let workingVersion = {
      ...resume.activeVersion,
      renderedSections: resume.activeVersion.renderedSections.map((section) => ({
        ...section,
        content: [...section.content]
      }))
    };
    let suggestions = [];

    for (const strategy of this.optimizationStrategies) {
      const result = await strategy.apply({
        resume,
        currentVersion: workingVersion,
        analysis,
        textGenerationProvider: this.textGenerationProvider
      });

      workingVersion = result.resumeVersion;
      suggestions = [...suggestions, ...(result.suggestions || [])];
    }

    const atsAudit = this.atsOptimizationService.audit(workingVersion, analysis);
    const newVersion = await this.resumeRepository.createVersion({
      resumeId,
      userId,
      versionLabel: versionLabel || `${analysis.targetRole} Optimized`,
      source: "jd_optimized",
      jobDescriptionId: analysis._id,
      renderedSections: atsAudit.resumeVersion.renderedSections,
      atsScore: atsAudit.atsScore,
      matchScore: analysis.scoring.overallMatchScore,
      missingSkills: workingVersion.missingSkills || analysis.missingSkills,
      suggestions: unique(suggestions)
    });

    await this.resumeRepository.setActiveVersion(resumeId, newVersion._id);

    const previousScore = resume.activeVersion.matchScore || 0;

    await this.eventBus.publish(
      new DomainEvent("resume.optimized", {
        userId,
        resumeId,
        resumeVersionId: newVersion._id,
        jobDescriptionId: analysis._id,
        matchScore: analysis.scoring.overallMatchScore,
        atsScore: atsAudit.atsScore,
        missingSkills: newVersion.missingSkills,
        optimizationDelta: analysis.scoring.overallMatchScore - previousScore
      })
    );

    return {
      analysis,
      optimizedResumeVersion: newVersion,
      suggestions: unique(suggestions)
    };
  }
}
