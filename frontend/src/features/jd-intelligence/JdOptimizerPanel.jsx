import { SectionCard } from "../../components/SectionCard.jsx";
import { useState } from "react";

export const JdOptimizerPanel = ({
  analysis,
  authenticated,
  busy,
  jdText,
  selectedResume,
  onAnalyze,
  onJdTextChange,
  onOptimize
}) => {
  const scoring = analysis?.scoring || {};
  const activeVersion = selectedResume?.activeVersion;
  const missingSkills = analysis?.missingSkills || activeVersion?.missingSkills || [];
  const suggestions = activeVersion?.suggestions || [];
  const [uploadNote, setUploadNote] = useState("");

  const handleJdUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (file.type === "application/pdf") {
      setUploadNote(`PDF selected: ${file.name}. Paste the JD text into the field after extracting it from the PDF.`);
      return;
    }

    const text = await file.text();
    onJdTextChange(text);
    setUploadNote(`Loaded ${file.name}.`);
  };

  return (
    <SectionCard
      className="panel-stretch"
      title="JD Intelligence Engine"
      subtitle="Analyze job descriptions, score the active resume, and create optimized versions"
    >
      <label className="field file-field">
        <span>Upload JD File</span>
        <input accept=".txt,.md,.pdf" onChange={handleJdUpload} type="file" />
        <small>Text files load directly. PDF upload is supported as an input step; paste extracted PDF text below.</small>
      </label>

      {uploadNote ? <p className="helper-copy">{uploadNote}</p> : null}

      <label className="field">
        <span>Job Description Text</span>
        <textarea
          className="textarea"
          onChange={(event) => onJdTextChange(event.target.value)}
          value={jdText}
        />
      </label>
      <div className="button-row">
        <button
          className="ghost-button"
          disabled={!authenticated || !selectedResume || busy}
          onClick={onAnalyze}
          type="button"
        >
          {busy ? "Running..." : "Analyze Resume"}
        </button>
        <button
          className="primary-button"
          disabled={!authenticated || !selectedResume || busy}
          onClick={onOptimize}
          type="button"
        >
          {busy ? "Optimizing..." : "Optimize Active Version"}
        </button>
      </div>
      <div className="metric-strip">
        <div>
          <span>Match Score</span>
          <strong>{scoring.overallMatchScore ?? activeVersion?.matchScore ?? 0}</strong>
        </div>
        <div>
          <span>ATS Score</span>
          <strong>{scoring.atsScore ?? activeVersion?.atsScore ?? 0}</strong>
        </div>
        <div>
          <span>Keyword Overlap</span>
          <strong>{scoring.keywordOverlapScore ?? 0}</strong>
        </div>
        <div>
          <span>Target Role</span>
          <strong>{analysis?.targetRole || "Waiting for analysis"}</strong>
        </div>
      </div>

      <div className="subsection">
        <div className="subsection-header subsection-header--inline">
          <h3>Missing Skills</h3>
          <span>{missingSkills.length}</span>
        </div>
        {missingSkills.length ? (
          <div className="pill-row">
            {missingSkills.map((skill) => (
              <span className="pill" key={skill}>
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className="helper-copy">Run analysis to surface uncovered skills from the job description.</p>
        )}
      </div>

      <div className="subsection">
        <div className="subsection-header subsection-header--inline">
          <h3>Optimization Suggestions</h3>
          <span>{suggestions.length}</span>
        </div>
        {suggestions.length ? (
          <ul className="compact-list">
            {suggestions.map((suggestion) => (
              <li key={suggestion}>{suggestion}</li>
            ))}
          </ul>
        ) : (
          <p className="helper-copy">Suggestions will appear after you optimize the active resume version.</p>
        )}
      </div>
    </SectionCard>
  );
};
