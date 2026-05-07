import { SectionCard } from "../../components/SectionCard.jsx";

const portfolioThemes = [
  { key: "graphite", label: "Graphite", tone: "Dark editorial" },
  { key: "noir", label: "Noir", tone: "High contrast" },
  { key: "terminal", label: "Terminal", tone: "Developer dark" },
  { key: "linen", label: "Linen", tone: "Light classic" }
];

export const PortfolioBuilderPanel = ({
  authenticated,
  busy,
  onGenerate,
  onPublish,
  onThemeChange,
  portfolio,
  selectedResume,
  theme,
  publicUrl
}) => {
  const activeVersion = selectedResume?.activeVersion;
  const summarySection = activeVersion?.renderedSections?.find((section) => section.key === "summary");
  const experienceSection = activeVersion?.renderedSections?.find((section) => section.key === "experience");
  const projectSection = activeVersion?.renderedSections?.find((section) => section.key === "projects");

  return (
    <SectionCard
      className="panel-stretch"
      title="Portfolio Builder"
      subtitle="Generate a portfolio from the active resume version and choose a base template"
    >
      <div className="portfolio-template-grid">
        {portfolioThemes.map((themeOption) => (
          <button
            className={`portfolio-template is-${themeOption.key} ${theme === themeOption.key ? "is-active" : ""}`.trim()}
            key={themeOption.key}
            onClick={() => onThemeChange(themeOption.key)}
            type="button"
          >
            <strong>{themeOption.label}</strong>
            <span>{themeOption.tone}</span>
          </button>
        ))}
      </div>

      <div className={`portfolio-preview portfolio-preview--${theme}`}>
        <h3>{activeVersion?.versionLabel || "No active version selected"}</h3>
        <p>{summarySection?.content?.join(" ") || "The hero section will use the active resume summary."}</p>
        <div className="metric-strip metric-strip--compact">
          <div>
            <span>Experience Highlights</span>
            <strong>{experienceSection?.content?.length || 0}</strong>
          </div>
          <div>
            <span>Projects</span>
            <strong>{projectSection?.content?.length || 0}</strong>
          </div>
        </div>
      </div>

      <div className="button-row">
        <button
          className="primary-button"
          disabled={!authenticated || !activeVersion || busy}
          onClick={onGenerate}
          type="button"
        >
          {busy ? "Generating..." : "Generate Portfolio"}
        </button>
        <button
          className="ghost-button"
          disabled={!authenticated || !portfolio?._id || busy}
          onClick={onPublish}
          type="button"
        >
          {busy ? "Publishing..." : "Publish"}
        </button>
      </div>

      {portfolio ? (
        <div className="subsection">
          <div className="subsection-header subsection-header--inline">
            <h3>Generated Output</h3>
            <span>{portfolio.publishedAt ? "Published" : "Draft"}</span>
          </div>
          <ul className="compact-list">
            <li>Slug: {portfolio.slug}</li>
            <li>Theme: {portfolio.theme}</li>
            <li>Endpoint: {publicUrl}</li>
          </ul>
        </div>
      ) : (
        <p className="helper-copy">
          Generate a portfolio after creating or optimizing a resume version.
        </p>
      )}
    </SectionCard>
  );
};
