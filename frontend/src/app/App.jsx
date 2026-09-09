import { startTransition, useEffect, useState } from "react";
import { AuthPanel } from "../features/auth/AuthPanel.jsx";
import { ResumeStudio } from "../features/resume/ResumeStudio.jsx";
import { JdOptimizerPanel } from "../features/jd-intelligence/JdOptimizerPanel.jsx";
import { PortfolioBuilderPanel } from "../features/portfolio/PortfolioBuilderPanel.jsx";
import { PublicPortfolioPage } from "../features/portfolio/PublicPortfolioPage.jsx";
import { api, getPublicAppUrl } from "../lib/api.js";

const SESSION_STORAGE_KEY = "resume-portfolio-builder-session";
const THEME_STORAGE_KEY = "resume-portfolio-builder-theme";

const initialAuthForm = {
  fullName: "",
  email: "",
  password: ""
};

const initialResumeDraft = {
  title: "",
  templateKey: "modern",
  summary: "",
  skills: "",
  experience: "",
  projects: "",
  education: ""
};

const initialAnalytics = {
  latestSnapshots: [],
  averages: {
    matchScore: 0,
    atsScore: 0,
    optimizationDelta: 0
  }
};

const initialFeedback = {
  tone: "neutral",
  message: "Create an account or log in to start generating resumes and portfolios."
};

const defaultJobDescription = `We are hiring a Senior Backend Engineer with Node.js, MongoDB, Docker, AWS, and system design experience. Candidates should have 5+ years building scalable APIs and microservices, improving observability, and collaborating closely with product and platform teams.`;

const workspaceOptions = [
  {
    key: "resume",
    eyebrow: "Start here",
    title: "Generate a resume",
    description:
      "Create a polished resume from your experience, skills, and career goals. Choose a template, organize sections, and save multiple versions for different roles.",
    action: "Open Resume Builder"
  },
  {
    key: "portfolio",
    eyebrow: "Show your work",
    title: "Generate a portfolio",
    description:
      "Turn your active resume into a publish-ready portfolio page with themes, structure, and a shareable public URL for recruiters and hiring managers.",
    action: "Open Portfolio Builder"
  },
  {
    key: "jd",
    eyebrow: "Tailor it",
    title: "JD based alteration",
    description:
      "Paste a job description, compare it with your resume, and generate a role-specific version that improves keyword alignment, ATS fit, and match confidence.",
    action: "Open JD Alteration"
  }
];

const topicContent = [
  {
    key: "resume",
    title: "Resume Studio",
    summary:
      "Build the foundation of your career story with structured sections, editable drafts, and version history for every role you target.",
    focus: "Resume authoring, section editing, and version control."
  },
  {
    key: "jd",
    title: "JD Intelligence",
    summary:
      "Analyze job descriptions, measure fit, and generate optimization suggestions that make your resume more relevant to each opportunity.",
    focus: "Match scoring, ATS insights, and tailored content updates."
  },
  {
    key: "portfolio",
    title: "Portfolio Builder",
    summary:
      "Publish a professional portfolio page from your selected resume version so your work, skills, and impact are easy to share.",
    focus: "Theme selection, public publishing, and recruiter-friendly presentation."
  }
];

const sectionBlueprint = [
  { key: "summary", title: "Summary" },
  { key: "skills", title: "Skills" },
  { key: "experience", title: "Experience" },
  { key: "projects", title: "Projects" },
  { key: "education", title: "Education" }
];

const parseLines = (value) =>
  value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

const buildResumeSections = (draft) =>
  sectionBlueprint
    .map((section) => ({
      key: section.key,
      title: section.title,
      content: parseLines(draft[section.key] || "")
    }))
    .filter((section) => section.content.length);

const createProfileSnapshot = (draft) => ({
  headline: parseLines(draft.summary)[0] || draft.title,
  targetRoles: [draft.title],
  skills: parseLines(draft.skills)
});

const getErrorMessage = (error) => error?.message || "Something went wrong.";
const getPortfolioSlugFromPath = () => {
  if (typeof window === "undefined") {
    return "";
  }

  const prefix = "/portfolio/";

  if (!window.location.pathname.startsWith(prefix)) {
    return "";
  }

  return decodeURIComponent(window.location.pathname.slice(prefix.length)).trim();
};

export const App = () => {
  const publicPortfolioSlug = getPortfolioSlugFromPath();
  const [session, setSession] = useState({
    token: "",
    user: null,
    loading: true
  });
  const [authMode, setAuthMode] = useState("register");
  const [authForm, setAuthForm] = useState(initialAuthForm);
  const [resumeDraft, setResumeDraft] = useState(initialResumeDraft);
  const [jdText, setJdText] = useState(defaultJobDescription);
  const [portfolioTheme, setPortfolioTheme] = useState("graphite");
  const [feedback, setFeedback] = useState(initialFeedback);
  const [busy, setBusy] = useState({
    auth: false,
    resume: false,
    sync: false,
    jd: false,
    portfolio: false
  });
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [selectedResume, setSelectedResume] = useState(null);
  const [versions, setVersions] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [analytics, setAnalytics] = useState(initialAnalytics);
  const [trends, setTrends] = useState([]);
  const [activeWorkspace, setActiveWorkspace] = useState("home");
  const [themeMode, setThemeMode] = useState(() => window.localStorage.getItem(THEME_STORAGE_KEY) || "light");

  const isAuthenticated = Boolean(session.token && session.user);
  const activeVersion = selectedResume?.activeVersion || null;
  const publicPortfolioUrl = portfolio ? `${getPublicAppUrl()}/portfolio/${portfolio.slug}` : "";
  const activeWorkspaceOption = workspaceOptions.find((option) => option.key === activeWorkspace);

  const setBusyFlag = (key, value) => {
    setBusy((current) => ({ ...current, [key]: value }));
  };

  useEffect(() => {
    document.documentElement.dataset.theme = themeMode;
    window.localStorage.setItem(THEME_STORAGE_KEY, themeMode);
  }, [themeMode]);

  const resetWorkspace = () => {
    startTransition(() => {
      setResumes([]);
      setSelectedResumeId("");
      setSelectedResume(null);
      setVersions([]);
      setAnalysis(null);
      setPortfolio(null);
      setAnalytics(initialAnalytics);
      setTrends([]);
    });
  };

  const persistSession = (nextSession) => {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
    startTransition(() => {
      setSession({
        token: nextSession.token,
        user: nextSession.user,
        loading: false
      });
    });
  };

  const clearSession = () => {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    startTransition(() => {
      setSession({
        token: "",
        user: null,
        loading: false
      });
    });
    resetWorkspace();
  };

  const refreshWorkspace = async (token, preferredResumeId = "") => {
    const [resumeItems, dashboard] = await Promise.all([
      api.get("/resumes", token),
      api.get("/analytics/dashboard", token)
    ]);

    const requestedResumeId = preferredResumeId || selectedResumeId;
    const targetResumeId = resumeItems.some((resume) => resume._id === requestedResumeId)
      ? requestedResumeId
      : resumeItems[0]?._id || "";

    let nextResume = null;
    let nextVersions = [];
    let nextTrends = [];

    if (targetResumeId) {
      [nextResume, nextVersions, nextTrends] = await Promise.all([
        api.get(`/resumes/${targetResumeId}`, token),
        api.get(`/resumes/${targetResumeId}/versions`, token),
        api.get(`/analytics/resumes/${targetResumeId}/trends`, token)
      ]);
    }

    startTransition(() => {
      setResumes(resumeItems);
      setSelectedResumeId(targetResumeId);
      setSelectedResume(nextResume);
      setVersions(nextVersions);
      setTrends(nextTrends);
      setAnalytics(dashboard);
      if (preferredResumeId && preferredResumeId !== selectedResumeId) {
        setPortfolio(null);
      }
    });
  };

  useEffect(() => {
    const rawSession = window.localStorage.getItem(SESSION_STORAGE_KEY);

    if (!rawSession) {
      setSession((current) => ({ ...current, loading: false }));
      return;
    }

    let parsedSession = null;

    try {
      parsedSession = JSON.parse(rawSession);
    } catch {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      setSession((current) => ({ ...current, loading: false }));
      return;
    }

    if (!parsedSession?.token) {
      setSession((current) => ({ ...current, loading: false }));
      return;
    }

    let cancelled = false;

    const restore = async () => {
      try {
        const user = await api.get("/auth/me", parsedSession.token);

        if (cancelled) {
          return;
        }

        persistSession({
          token: parsedSession.token,
          user
        });
        await refreshWorkspace(parsedSession.token);
        setFeedback({
          tone: "success",
          message: `Session restored for ${user.fullName}.`
        });
      } catch (error) {
        if (cancelled) {
          return;
        }

        clearSession();
        setFeedback({
          tone: "error",
          message: `Could not restore the previous session. ${getErrorMessage(error)}`
        });
      }
    };

    restore();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleAuthFieldChange = (field, value) => {
    setAuthForm((current) => ({
      ...current,
      [field]: value
    }));
  };

  const handleResumeDraftChange = (field, value) => {
    setResumeDraft((current) => ({
      ...current,
      [field]: value
    }));
  };

  const handleAuthSubmit = async () => {
    if (authMode === "register" && !authForm.fullName.trim()) {
      setFeedback({
        tone: "error",
        message: "Full name is required to register."
      });
      return;
    }

    if (!authForm.email.trim() || !authForm.password.trim()) {
      setFeedback({
        tone: "error",
        message: "Email and password are required."
      });
      return;
    }

    setBusyFlag("auth", true);

    try {
      const endpoint = authMode === "register" ? "/auth/register" : "/auth/login";
      const payload =
        authMode === "register"
          ? authForm
          : {
              email: authForm.email,
              password: authForm.password
            };
      const result = await api.post(endpoint, payload);

      persistSession({
        token: result.accessToken,
        user: result.user
      });
      await refreshWorkspace(result.accessToken);
      setAuthForm((current) => ({
        ...current,
        password: ""
      }));
      setFeedback({
        tone: "success",
        message:
          authMode === "register"
            ? "Account created. The workspace is ready."
            : `Logged in as ${result.user.fullName}.`
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: getErrorMessage(error)
      });
    } finally {
      setBusyFlag("auth", false);
    }
  };

  const handleLogout = () => {
    clearSession();
    setActiveWorkspace("home");
    setFeedback({
      tone: "neutral",
      message: "Session cleared. Log back in to continue editing."
    });
  };

  const handleCreateResume = async () => {
    const sections = buildResumeSections(resumeDraft);

    if (!sections.length) {
      setFeedback({
        tone: "error",
        message: "Add at least one non-empty resume section before creating a resume."
      });
      return;
    }

    setBusyFlag("resume", true);

    try {
      const createdResume = await api.post(
        "/resumes",
        {
          title: resumeDraft.title.trim() || "Untitled Resume",
          templateKey: resumeDraft.templateKey,
          profileSnapshot: createProfileSnapshot(resumeDraft),
          sections,
          tags: parseLines(resumeDraft.skills).slice(0, 4)
        },
        session.token
      );

      await refreshWorkspace(session.token, createdResume._id);
      setFeedback({
        tone: "success",
        message: `Created "${createdResume.title}" and set its base version as active.`
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: getErrorMessage(error)
      });
    } finally {
      setBusyFlag("resume", false);
    }
  };

  const handleGenerateResumeDraft = async () => {
    const sections = buildResumeSections(resumeDraft);

    if (!resumeDraft.title.trim() && !sections.length) {
      setFeedback({
        tone: "error",
        message: "Add a resume title or rough notes before generating."
      });
      return;
    }

    setBusyFlag("resume", true);

    try {
      const generated = await api.post(
        "/resumes/generate",
        {
          title: resumeDraft.title.trim() || "Generated Resume",
          templateKey: resumeDraft.templateKey,
          profileSnapshot: createProfileSnapshot(resumeDraft),
          sections
        },
        session.token
      );

      const sectionMap = Object.fromEntries(
        (generated.sections || []).map((section) => [section.key, (section.content || []).join("\n")])
      );

      setResumeDraft((current) => ({
        ...current,
        title: generated.title || current.title,
        templateKey: generated.templateKey || current.templateKey,
        summary: sectionMap.summary || current.summary,
        skills: sectionMap.skills || current.skills,
        experience: sectionMap.experience || current.experience,
        projects: sectionMap.projects || current.projects,
        education: sectionMap.education || current.education
      }));

      setFeedback({
        tone: "success",
        message: "Generated a resume draft from your notes. Review it, then create or save it."
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: getErrorMessage(error)
      });
    } finally {
      setBusyFlag("resume", false);
    }
  };

  const buildResumePayload = () => ({
    title: resumeDraft.title.trim() || "Untitled Resume",
    templateKey: resumeDraft.templateKey,
    profileSnapshot: createProfileSnapshot(resumeDraft),
    sections: buildResumeSections(resumeDraft),
    tags: parseLines(resumeDraft.skills).slice(0, 8)
  });

  const handleUpdateResume = async () => {
    if (!selectedResumeId) {
      setFeedback({
        tone: "error",
        message: "Select a resume before saving edits."
      });
      return;
    }

    const payload = buildResumePayload();

    if (!payload.sections.length) {
      setFeedback({
        tone: "error",
        message: "Add at least one non-empty section before saving edits."
      });
      return;
    }

    setBusyFlag("resume", true);

    try {
      await api.put(`/resumes/${selectedResumeId}`, payload, session.token);
      await refreshWorkspace(session.token, selectedResumeId);
      setFeedback({
        tone: "success",
        message: "Saved resume edits and created a new active version."
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: getErrorMessage(error)
      });
    } finally {
      setBusyFlag("resume", false);
    }
  };

  const handleDeleteResume = async () => {
    if (!selectedResumeId) {
      setFeedback({
        tone: "error",
        message: "Select a resume before deleting it."
      });
      return;
    }

    setBusyFlag("resume", true);

    try {
      await api.delete(`/resumes/${selectedResumeId}`, session.token);
      await refreshWorkspace(session.token);
      setPortfolio(null);
      setFeedback({
        tone: "success",
        message: "Deleted the selected resume and its versions."
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: getErrorMessage(error)
      });
    } finally {
      setBusyFlag("resume", false);
    }
  };

  const handleLoadSelectedIntoEditor = () => {
    if (!selectedResume) {
      return;
    }

    const sectionMap = Object.fromEntries(
      (selectedResume.activeVersion?.renderedSections || selectedResume.canonicalSections || []).map((section) => [
        section.key,
        section.content?.join("\n") || ""
      ])
    );

    setResumeDraft({
      title: selectedResume.title || "",
      templateKey: selectedResume.templateKey || "modern",
      summary: sectionMap.summary || "",
      skills: sectionMap.skills || "",
      experience: sectionMap.experience || "",
      projects: sectionMap.projects || "",
      education: sectionMap.education || ""
    });

    setFeedback({
      tone: "neutral",
      message: "Loaded the selected resume into the editor."
    });
  };

  const handleSelectResume = async (resumeId) => {
    setBusyFlag("sync", true);

    try {
      await refreshWorkspace(session.token, resumeId);
      setFeedback({
        tone: "neutral",
        message: "Loaded resume details and analytics for the selected item."
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: getErrorMessage(error)
      });
    } finally {
      setBusyFlag("sync", false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedResumeId) {
      setFeedback({
        tone: "error",
        message: "Create or select a resume before running JD analysis."
      });
      return;
    }

    setBusyFlag("jd", true);

    try {
      const result = await api.post(
        "/jd/analyze",
        {
          resumeId: selectedResumeId,
          text: jdText
        },
        session.token
      );

      setAnalysis(result);
      setFeedback({
        tone: "success",
        message: `Analysis complete for the ${result.targetRole || "selected"} role.`
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: getErrorMessage(error)
      });
    } finally {
      setBusyFlag("jd", false);
    }
  };

  const handleOptimize = async () => {
    if (!selectedResumeId) {
      setFeedback({
        tone: "error",
        message: "Create or select a resume before optimizing it."
      });
      return;
    }

    setBusyFlag("jd", true);

    try {
      const result = await api.post(
        "/jd/optimize",
        {
          resumeId: selectedResumeId,
          text: jdText,
          versionLabel: "JD Optimized Version"
        },
        session.token
      );

      setAnalysis(result.analysis);
      await refreshWorkspace(session.token, selectedResumeId);
      setFeedback({
        tone: "success",
        message: `Optimization created a new version with ${result.analysis.scoring.overallMatchScore} match score.`
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: getErrorMessage(error)
      });
    } finally {
      setBusyFlag("jd", false);
    }
  };

  const handleGeneratePortfolio = async () => {
    if (!activeVersion?._id) {
      setFeedback({
        tone: "error",
        message: "An active resume version is required before generating a portfolio."
      });
      return;
    }

    setBusyFlag("portfolio", true);

    try {
      const result = await api.post(
        "/portfolios",
        {
          resumeVersionId: activeVersion._id,
          theme: portfolioTheme
        },
        session.token
      );

      setPortfolio(result);
      setFeedback({
        tone: "success",
        message: `Portfolio generated with slug ${result.slug}.`
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: getErrorMessage(error)
      });
    } finally {
      setBusyFlag("portfolio", false);
    }
  };

  const handlePublishPortfolio = async () => {
    if (!portfolio?._id) {
      setFeedback({
        tone: "error",
        message: "Generate a portfolio before publishing it."
      });
      return;
    }

    setBusyFlag("portfolio", true);

    try {
      const result = await api.post(`/portfolios/${portfolio._id}/publish`, undefined, session.token);
      setPortfolio(result);
      setFeedback({
        tone: "success",
        message: `Portfolio published at ${getPublicAppUrl()}/portfolio/${result.slug}.`
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message: getErrorMessage(error)
      });
    } finally {
      setBusyFlag("portfolio", false);
    }
  };

  if (publicPortfolioSlug) {
    return <PublicPortfolioPage slug={publicPortfolioSlug} />;
  }

  if (session.loading) {
    return (
      <main className="auth-shell">
        <section className="auth-stage auth-stage--loading">
          <div className="auth-copy">
            <p className="eyebrow">Autonomous Career Toolkit</p>
            <h1>Loading your workspace</h1>
            <p className="hero-copy">
              Checking the saved session and preparing the resume builder.
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="auth-shell">
        <section className="auth-stage">
          <div className="auth-copy">
            <p className="eyebrow">Autonomous Career Toolkit</p>
            <h1>Login or sign up first. Build everything after that.</h1>
            <p className="hero-copy">
              The workspace stays hidden until authentication is complete. After login, you can
              create resumes, optimize them for job descriptions, publish portfolios, and review
              analytics from one dashboard.
            </p>

            <div className="hero-stats">
              <div>
                <span>Resume Studio</span>
                <strong>Base versions and history</strong>
              </div>
              <div>
                <span>JD Engine</span>
                <strong>Optimization and ATS scoring</strong>
              </div>
              <div>
                <span>Portfolio</span>
                <strong>Generate and publish from resume data</strong>
              </div>
            </div>
          </div>

          <div className="auth-side">
            <div className={`feedback-banner is-${feedback.tone}`.trim()}>{feedback.message}</div>
            <AuthPanel
              authForm={authForm}
              authMode={authMode}
              isLoading={busy.auth}
              onAuthFieldChange={handleAuthFieldChange}
              onAuthModeChange={setAuthMode}
              onAuthSubmit={handleAuthSubmit}
            />
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <section className="workspace-topbar">
        <div className="workspace-brand">
          <p className="eyebrow">Autonomous Career Toolkit</p>
          <h1>AI-Powered Resume and Portfolio Builder</h1>
          <p className="hero-copy">
            Logged in as {session.user?.fullName}. Build resumes, optimize versions, and publish
            portfolio outputs from the authenticated workspace.
          </p>
        </div>

        <div className="workspace-userbar">
          <div className="identity-chip">
            <span>{(session.user?.fullName || session.user?.email || "U").charAt(0).toUpperCase()}</span>
            <div>
              <strong>{session.user?.fullName}</strong>
              <small>{session.user?.email}</small>
            </div>
          </div>
          <button className="ghost-button" onClick={handleLogout} type="button">
            Logout
          </button>
          <div className="mode-toggle theme-toggle" aria-label="Theme mode">
            {["light", "dark"].map((mode) => (
              <button
                className={`toggle-button ${themeMode === mode ? "is-active" : ""}`.trim()}
                key={mode}
                onClick={() => setThemeMode(mode)}
                type="button"
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className={`feedback-banner is-${feedback.tone}`.trim()}>{feedback.message}</div>

      <section className="hero-stats hero-stats--workspace">
        <div>
          <span>Saved Resumes</span>
          <strong>{resumes.length}</strong>
        </div>
        <div>
          <span>Active Version</span>
          <strong>{activeVersion?.versionLabel || "Waiting"}</strong>
        </div>
        <div>
          <span>Portfolio</span>
          <strong>{portfolio?.publishedAt ? "Published" : portfolio ? "Draft" : "Not Generated"}</strong>
        </div>
      </section>

      {activeWorkspace === "home" ? (
        <section className="choice-stage" aria-label="Choose what to work on">
          <div className="choice-intro">
            <p className="eyebrow">Choose your work</p>
            <h2>What do you want to build today?</h2>
            <p>
              Pick one workspace first. Each tool opens on its own, so the screen stays focused
              while you create, publish, or tailor your career documents.
            </p>
          </div>

          <div className="choice-grid">
            {workspaceOptions.map((option) => (
              <button
                className="choice-card"
                key={option.key}
                onClick={() => setActiveWorkspace(option.key)}
                type="button"
              >
                <span>{option.eyebrow}</span>
                <strong>{option.title}</strong>
                <small>{option.description}</small>
                <em>{option.action}</em>
              </button>
            ))}
          </div>

          <div className="choice-grid choice-grid--topics" aria-label="CareerCraft topic guide">
            {topicContent.map((topic) => (
              <article className="choice-card" key={topic.key}>
                <span>Topic focus</span>
                <strong>{topic.title}</strong>
                <small>{topic.summary}</small>
                <em>{topic.focus}</em>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <section className="focused-workspace">
          <div className="workspace-switcher">
            <button className="ghost-button" onClick={() => setActiveWorkspace("home")} type="button">
              Back to choices
            </button>
            <div>
              <span>{activeWorkspaceOption?.eyebrow}</span>
              <strong>{activeWorkspaceOption?.title}</strong>
            </div>
            <div className="mini-grid">
              {workspaceOptions.map((option) => (
                <button
                  className={`toggle-button ${activeWorkspace === option.key ? "is-active" : ""}`.trim()}
                  key={option.key}
                  onClick={() => setActiveWorkspace(option.key)}
                  type="button"
                >
                  {option.title}
                </button>
              ))}
            </div>
          </div>

          {activeWorkspace === "resume" ? (
            <ResumeStudio
              authenticated={isAuthenticated}
              busy={busy.resume || busy.sync}
              draft={resumeDraft}
              onCreateResume={handleCreateResume}
              onDeleteResume={handleDeleteResume}
              onDraftChange={handleResumeDraftChange}
              onGenerateResumeDraft={handleGenerateResumeDraft}
              onLoadSelected={handleLoadSelectedIntoEditor}
              onSelectResume={handleSelectResume}
              onUpdateResume={handleUpdateResume}
              resumes={resumes}
              selectedResume={selectedResume}
              selectedResumeId={selectedResumeId}
              versions={versions}
            />
          ) : null}

          {activeWorkspace === "jd" ? (
            <JdOptimizerPanel
              analysis={analysis}
              authenticated={isAuthenticated}
              busy={busy.jd}
              jdText={jdText}
              onAnalyze={handleAnalyze}
              onJdTextChange={setJdText}
              onOptimize={handleOptimize}
              selectedResume={selectedResume}
            />
          ) : null}

          {activeWorkspace === "portfolio" ? (
            <PortfolioBuilderPanel
              authenticated={isAuthenticated}
              busy={busy.portfolio}
              onGenerate={handleGeneratePortfolio}
              onPublish={handlePublishPortfolio}
              onThemeChange={setPortfolioTheme}
              portfolio={portfolio}
              publicUrl={publicPortfolioUrl}
              selectedResume={selectedResume}
              theme={portfolioTheme}
            />
          ) : null}
        </section>
      )}
    </main>
  );
};
