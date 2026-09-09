import { SectionCard } from "../../components/SectionCard.jsx";

const sectionFields = [
  {
    key: "summary",
    label: "Professional Summary",
    placeholder: "Paste a short profile, career goal, or rough summary notes.",
    rows: 4
  },
  {
    key: "skills",
    label: "Skills",
    placeholder: "Add skills one per line, for example React, Node.js, SQL.",
    rows: 5
  },
  {
    key: "experience",
    label: "Experience Highlights",
    placeholder: "Add work achievements, responsibilities, internships, or highlights.",
    rows: 5
  },
  {
    key: "projects",
    label: "Projects",
    placeholder: "Add project names, tech stack, and what each project does.",
    rows: 4
  },
  {
    key: "education",
    label: "Education",
    placeholder: "Add degree, college, graduation year, coursework, or certifications.",
    rows: 3
  }
];

const skillBank = {
  backend: ["Node.js", "Express", "MongoDB", "PostgreSQL", "Docker", "AWS", "REST APIs", "System Design"],
  frontend: ["React", "TypeScript", "Vite", "Tailwind CSS", "Accessibility", "Testing Library", "Figma"],
  fullstack: ["React", "Node.js", "Express", "MongoDB", "PostgreSQL", "Docker", "CI/CD", "API Design"],
  data: ["Python", "SQL", "Power BI", "Pandas", "Machine Learning", "Data Visualization", "ETL"],
  devops: ["Docker", "Kubernetes", "AWS", "Terraform", "CI/CD", "Linux", "Monitoring", "GitHub Actions"],
  default: ["Communication", "Problem Solving", "Leadership", "Documentation", "Agile Delivery", "Stakeholder Management"]
};

const getSkillSuggestions = (title = "") => {
  const normalizedTitle = title.toLowerCase();
  const matchedKey =
    Object.keys(skillBank).find((key) => normalizedTitle.includes(key)) ||
    (normalizedTitle.includes("software") ? "fullstack" : "default");

  return skillBank[matchedKey];
};

const toResumeText = (resumeVersion) =>
  (resumeVersion?.renderedSections || [])
    .map((section) => `${section.title}\n${(section.content || []).join("\n")}`)
    .join("\n\n");

const downloadFile = (filename, type, content) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

const exportWord = (selectedResume) => {
  const activeVersion = selectedResume?.activeVersion;
  if (!activeVersion) {
    return;
  }

  const body = (activeVersion.renderedSections || [])
    .map(
      (section) =>
        `<h2>${section.title}</h2><ul>${(section.content || []).map((item) => `<li>${item}</li>`).join("")}</ul>`
    )
    .join("");

  downloadFile(
    `${selectedResume.title || "resume"}.doc`,
    "application/msword",
    `<!doctype html><html><head><meta charset="utf-8"><title>${selectedResume.title}</title></head><body><h1>${selectedResume.title}</h1>${body}</body></html>`
  );
};

const exportPdf = (selectedResume) => {
  const activeVersion = selectedResume?.activeVersion;
  if (!activeVersion) {
    return;
  }

  const printWindow = window.open("", "_blank", "noopener,noreferrer");
  if (!printWindow) {
    return;
  }

  printWindow.document.write(`
    <html>
      <head>
        <title>${selectedResume.title || "Resume"}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 32px; color: #111; }
          h1 { margin-bottom: 8px; }
          h2 { border-bottom: 1px solid #ddd; padding-bottom: 6px; margin-top: 24px; }
          li { margin: 8px 0; }
        </style>
      </head>
      <body>
        <h1>${selectedResume.title || "Resume"}</h1>
        ${(activeVersion.renderedSections || [])
          .map(
            (section) =>
              `<section><h2>${section.title}</h2><ul>${(section.content || [])
                .map((item) => `<li>${item}</li>`)
                .join("")}</ul></section>`
          )
          .join("")}
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
};

const parseImportedResume = (text) => {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return {
    summary: lines.slice(0, 3).join("\n"),
    skills: lines.filter((line) => /javascript|react|node|python|sql|aws|docker|mongo|css|html/i.test(line)).join("\n"),
    experience: lines.slice(3, 9).join("\n"),
    projects: lines.filter((line) => /project|built|created|developed/i.test(line)).slice(0, 4).join("\n")
  };
};

export const ResumeStudio = ({
  authenticated,
  busy,
  draft,
  resumes,
  selectedResume,
  selectedResumeId,
  versions,
  onCreateResume,
  onDeleteResume,
  onDraftChange,
  onGenerateResumeDraft,
  onLoadSelected,
  onSelectResume,
  onUpdateResume
}) => {
  const activeVersion = selectedResume?.activeVersion;
  const suggestions = getSkillSuggestions(draft.title);
  const activeResumeText = toResumeText(activeVersion);

  const addSkill = (skill) => {
    const currentSkills = new Set(
      String(draft.skills || "")
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean)
    );
    currentSkills.add(skill);
    onDraftChange("skills", Array.from(currentSkills).join("\n"));
  };

  const handleResumeImport = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (file.type === "application/pdf") {
      onDraftChange("summary", `${draft.summary}\n\nPDF selected: ${file.name}. Paste extracted PDF text here for best results.`.trim());
      return;
    }

    const text = await file.text();
    const parsed = parseImportedResume(text);
    Object.entries(parsed).forEach(([key, value]) => {
      if (value) {
        onDraftChange(key, value);
      }
    });
  };

  return (
    <SectionCard
      className="panel-stretch"
      title="Resume Studio"
      subtitle="Create base resumes, switch templates, and inspect active versions"
    >
      <div className="resume-layout">
        <div className="workspace-stack">
          <label className="field">
            <span>Resume Title</span>
            <input
              className="input"
              onChange={(event) => onDraftChange("title", event.target.value)}
              placeholder="Backend Engineer Resume"
              value={draft.title}
            />
          </label>

          <div className="template-row">
            {["classic", "modern", "executive"].map((templateKey) => (
              <button
                className={`pill-button ${draft.templateKey === templateKey ? "is-active" : ""}`.trim()}
                key={templateKey}
                onClick={() => onDraftChange("templateKey", templateKey)}
                type="button"
              >
                {templateKey}
              </button>
            ))}
          </div>

          <div className="subsection">
            <div className="subsection-header subsection-header--inline">
              <h3>AI Skill Suggestions</h3>
              <span>Based on title</span>
            </div>
            <div className="pill-row">
              {suggestions.map((skill) => (
                <button className="pill-button" key={skill} onClick={() => addSkill(skill)} type="button">
                  {skill}
                </button>
              ))}
            </div>
          </div>

          <label className="field file-field">
            <span>Upload Resume Text</span>
            <input accept=".txt,.md,.pdf" onChange={handleResumeImport} type="file" />
            <small>Text files are imported into fields. For PDF resumes, paste the extracted text after upload.</small>
          </label>

          <div className="draft-grid">
            {sectionFields.map((field) => (
              <label className="field" key={field.key}>
                <span>{field.label}</span>
                <textarea
                  className="textarea section-textarea"
                  onChange={(event) => onDraftChange(field.key, event.target.value)}
                  placeholder={field.placeholder}
                  rows={field.rows}
                  value={draft[field.key]}
                />
              </label>
            ))}
          </div>

          <div className="button-row">
            <button
              className="ghost-button"
              disabled={!authenticated || busy}
              onClick={onGenerateResumeDraft}
              type="button"
            >
              {busy ? "Generating..." : "Generate With LLM"}
            </button>
            <button
              className="primary-button"
              disabled={!authenticated || busy}
              onClick={onCreateResume}
              type="button"
            >
              {busy ? "Creating..." : "Create Base Resume"}
            </button>
            <button
              className="ghost-button"
              disabled={!authenticated || !selectedResumeId || busy}
              onClick={onUpdateResume}
              type="button"
            >
              Save Edits
            </button>
          </div>
        </div>

        <div className="workspace-stack">
          <div className="subsection">
            <div className="subsection-header">
              <h3>Saved Resumes</h3>
              <span>{resumes.length}</span>
            </div>
            {resumes.length ? (
              <div className="resume-list">
                {resumes.map((resume) => (
                  <button
                    className={`resume-list__item ${selectedResumeId === resume._id ? "is-active" : ""}`.trim()}
                    key={resume._id}
                    onClick={() => onSelectResume(resume._id)}
                    type="button"
                  >
                    <strong>{resume.title}</strong>
                    <small>{resume.templateKey}</small>
                  </button>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <strong>No resume yet</strong>
                <p>Create one from the draft builder after signing in.</p>
              </div>
            )}
          </div>

          <div className="subsection">
            <div className="subsection-header subsection-header--inline">
              <h3>Workspace Actions</h3>
              <span>{selectedResume ? "Selected" : "Waiting"}</span>
            </div>
            <div className="button-row">
              <button className="ghost-button" disabled={!selectedResume || busy} onClick={onLoadSelected} type="button">
                Edit Selected
              </button>
              <button className="danger-button" disabled={!selectedResume || busy} onClick={onDeleteResume} type="button">
                Delete
              </button>
              <button className="ghost-button" disabled={!activeVersion} onClick={() => exportWord(selectedResume)} type="button">
                Export Word
              </button>
              <button className="ghost-button" disabled={!activeVersion} onClick={() => exportPdf(selectedResume)} type="button">
                Export PDF
              </button>
            </div>
          </div>

          <div className="subsection">
            <div className="subsection-header">
              <h3>Active Version</h3>
              <span>{activeVersion?.versionLabel || "No active version"}</span>
            </div>

            {activeVersion ? (
              <>
                <div className="resume-preview">
                  <h3>{selectedResume?.title}</h3>
                  <pre>{activeResumeText}</pre>
                </div>

                <div className="metric-strip metric-strip--compact">
                  <div>
                    <span>Match Score</span>
                    <strong>{activeVersion.matchScore || 0}</strong>
                  </div>
                  <div>
                    <span>ATS Score</span>
                    <strong>{activeVersion.atsScore || 0}</strong>
                  </div>
                </div>

                <div className="section-stack">
                  {activeVersion.renderedSections?.map((section) => (
                    <div className="section-preview" key={section.key}>
                      <h4>{section.title}</h4>
                      <ul className="compact-list">
                        {section.content?.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="subsection-header subsection-header--inline">
                  <h3>Version History</h3>
                  <span>{versions.length}</span>
                </div>
                <div className="version-list">
                  {versions.map((version) => (
                    <div className="version-pill" key={version._id}>
                      <strong>{version.versionLabel}</strong>
                      <small>
                        {version.source} - match {version.matchScore || 0} - ATS {version.atsScore || 0}
                      </small>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-state">
                <strong>No selected resume</strong>
                <p>Choose a saved resume to inspect its active version and version history.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </SectionCard>
  );
};
