import { SectionCard } from "../../components/SectionCard.jsx";

export const AuthPanel = ({
  authMode,
  authForm,
  isLoading,
  onAuthModeChange,
  onAuthSubmit,
  onAuthFieldChange
}) => {
  return (
    <SectionCard
      className="auth-panel"
      title={authMode === "register" ? "Create Account" : "Welcome Back"}
      subtitle="Sign in first, then access the resume and portfolio workspace"
    >
      <div className="mode-toggle">
        <button
          className={`toggle-button ${authMode === "register" ? "is-active" : ""}`.trim()}
          onClick={() => onAuthModeChange("register")}
          type="button"
        >
          Register
        </button>
        <button
          className={`toggle-button ${authMode === "login" ? "is-active" : ""}`.trim()}
          onClick={() => onAuthModeChange("login")}
          type="button"
        >
          Login
        </button>
      </div>

      <div className="mini-grid auth-grid">
        {authMode === "register" ? (
          <input
            className="input"
            onChange={(event) => onAuthFieldChange("fullName", event.target.value)}
            placeholder="Full Name"
            value={authForm.fullName}
          />
        ) : null}
        <input
          className="input"
          onChange={(event) => onAuthFieldChange("email", event.target.value)}
          placeholder="Email"
          type="email"
          value={authForm.email}
        />
        <input
          className="input"
          onChange={(event) => onAuthFieldChange("password", event.target.value)}
          placeholder="Password"
          type="password"
          value={authForm.password}
        />
      </div>

      <div className="button-row">
        <button
          className="primary-button"
          disabled={isLoading}
          onClick={onAuthSubmit}
          type="button"
        >
          {isLoading ? "Working..." : authMode === "register" ? "Create Account" : "Login"}
        </button>
      </div>
      <p className="helper-copy">
        Sessions stay in the browser so the workspace opens directly after refresh.
      </p>
    </SectionCard>
  );
};
