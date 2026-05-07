import { useEffect, useState } from "react";
import { api } from "../../lib/api.js";

const initialState = {
  loading: true,
  error: "",
  portfolio: null
};

export const PublicPortfolioPage = ({ slug }) => {
  const [state, setState] = useState(initialState);

  useEffect(() => {
    let cancelled = false;

    const loadPortfolio = async () => {
      try {
        const portfolio = await api.get(`/portfolios/${slug}`);

        if (cancelled) {
          return;
        }

        setState({
          loading: false,
          error: "",
          portfolio
        });
      } catch (error) {
        if (cancelled) {
          return;
        }

        setState({
          loading: false,
          error: error?.message || "Portfolio could not be loaded.",
          portfolio: null
        });
      }
    };

    loadPortfolio();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (state.loading) {
    return (
      <main className="public-shell">
        <section className="public-card">
          <p className="eyebrow">Public Portfolio</p>
          <h1>Loading portfolio</h1>
          <p className="hero-copy">Fetching the published portfolio content.</p>
        </section>
      </main>
    );
  }

  if (state.error || !state.portfolio) {
    return (
      <main className="public-shell">
        <section className="public-card">
          <p className="eyebrow">Public Portfolio</p>
          <h1>Portfolio unavailable</h1>
          <p className="hero-copy">{state.error || "This portfolio is not available."}</p>
          <a className="ghost-button public-link" href="/">
            Back to app
          </a>
        </section>
      </main>
    );
  }

  const { portfolio } = state;

  return (
    <main className={`public-shell public-shell--${portfolio.theme || "graphite"}`.trim()}>
      <section className="public-hero">
        <div>
          <p className="eyebrow">Published Portfolio</p>
          <h1>{portfolio.hero?.headline || "Professional Portfolio"}</h1>
          <p className="hero-copy">
            {portfolio.hero?.summary || "Published from the resume builder workspace."}
          </p>
        </div>
        <div className="public-meta">
          <span>{portfolio.theme || "graphite"} theme</span>
          <strong>
            {portfolio.publishedAt
              ? `Published ${new Date(portfolio.publishedAt).toLocaleDateString()}`
              : "Draft"}
          </strong>
        </div>
      </section>

      <section className="public-grid">
        <article className="public-card">
          <h2>Experience</h2>
          {portfolio.experiences?.length ? (
            <ul className="compact-list">
              {portfolio.experiences.map((item, index) => (
                <li key={`${item.highlight || "experience"}-${index}`}>
                  {item.highlight || "Experience highlight"}
                </li>
              ))}
            </ul>
          ) : (
            <p className="helper-copy">No experience highlights were published.</p>
          )}
        </article>

        <article className="public-card">
          <h2>Projects</h2>
          {portfolio.projects?.length ? (
            <ul className="compact-list">
              {portfolio.projects.map((item, index) => (
                <li key={`${item.title || "project"}-${index}`}>{item.title || "Project"}</li>
              ))}
            </ul>
          ) : (
            <p className="helper-copy">No projects were published.</p>
          )}
        </article>
      </section>
    </main>
  );
};
