import { SectionCard } from "../../components/SectionCard.jsx";

export const AnalyticsPanel = ({ analytics, authenticated, trends }) => {
  const chartPoints = trends.length
    ? trends.slice(-6).map((snapshot, index) => ({
        key: `${snapshot.createdAt}-${index}`,
        label: `Run ${index + 1}`,
        value: snapshot.matchScore || 0
      }))
    : analytics.latestSnapshots.slice(0, 6).reverse().map((snapshot, index) => ({
        key: `${snapshot._id}-${index}`,
        label: `Run ${index + 1}`,
        value: snapshot.matchScore || 0
      }));

  const peak = Math.max(...chartPoints.map((point) => point.value), 100);

  return (
    <SectionCard
      className="panel-stretch"
      title="Analytics"
      subtitle="Track optimization runs, dashboard averages, and resume-level score trends"
    >
      {chartPoints.length ? (
        <div className="chart-mock">
          {chartPoints.map((point) => (
            <div className="chart-column" key={point.key}>
              <div
                className="bar"
                style={{ height: `${Math.max(18, Math.round((point.value / peak) * 100))}%` }}
              />
              <span>{point.label}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <strong>No analytics yet</strong>
          <p>Run at least one optimization to populate dashboard averages and trend snapshots.</p>
        </div>
      )}

      <div className="metric-strip">
        <div>
          <span>Average Match</span>
          <strong>{analytics.averages.matchScore}</strong>
        </div>
        <div>
          <span>Average ATS</span>
          <strong>{analytics.averages.atsScore}</strong>
        </div>
        <div>
          <span>Avg Delta</span>
          <strong>{analytics.averages.optimizationDelta >= 0 ? "+" : ""}{analytics.averages.optimizationDelta}</strong>
        </div>
      </div>

      <div className="subsection">
        <div className="subsection-header subsection-header--inline">
          <h3>Recent Runs</h3>
          <span>{analytics.latestSnapshots.length}</span>
        </div>
        {authenticated && analytics.latestSnapshots.length ? (
          <div className="version-list">
            {analytics.latestSnapshots.slice(0, 4).map((snapshot) => (
              <div className="version-pill" key={snapshot._id}>
                <strong>
                  Match {snapshot.matchScore || 0} / ATS {snapshot.atsScore || 0}
                </strong>
                <small>
                  Delta {snapshot.optimizationDelta >= 0 ? "+" : ""}
                  {snapshot.optimizationDelta || 0}
                </small>
              </div>
            ))}
          </div>
        ) : (
          <p className="helper-copy">Analytics appear here once optimization snapshots are recorded.</p>
        )}
      </div>
    </SectionCard>
  );
};
