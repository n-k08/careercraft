export class AnalyticsService {
  constructor({ analyticsRepository }) {
    this.analyticsRepository = analyticsRepository;
  }

  async captureOptimizationSnapshot(payload) {
    return this.analyticsRepository.create({
      userId: payload.userId,
      resumeId: payload.resumeId,
      resumeVersionId: payload.resumeVersionId,
      jobDescriptionId: payload.jobDescriptionId,
      matchScore: payload.matchScore,
      atsScore: payload.atsScore,
      missingSkillCount: payload.missingSkills?.length || 0,
      optimizationDelta: payload.optimizationDelta || 0
    });
  }

  async getDashboard(userId) {
    const snapshots = await this.analyticsRepository.listByUser(userId, 30);

    const totals = snapshots.reduce(
      (aggregate, snapshot) => {
        aggregate.matchScore += snapshot.matchScore || 0;
        aggregate.atsScore += snapshot.atsScore || 0;
        aggregate.optimizationDelta += snapshot.optimizationDelta || 0;
        return aggregate;
      },
      { matchScore: 0, atsScore: 0, optimizationDelta: 0 }
    );

    const count = snapshots.length || 1;

    return {
      latestSnapshots: snapshots,
      averages: {
        matchScore: Math.round(totals.matchScore / count),
        atsScore: Math.round(totals.atsScore / count),
        optimizationDelta: Math.round(totals.optimizationDelta / count)
      }
    };
  }

  async getResumeTrends(resumeId) {
    const snapshots = await this.analyticsRepository.listByResume(resumeId);

    return snapshots.map((snapshot) => ({
      createdAt: snapshot.createdAt,
      matchScore: snapshot.matchScore,
      atsScore: snapshot.atsScore,
      optimizationDelta: snapshot.optimizationDelta
    }));
  }
}
