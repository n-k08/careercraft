export const SectionCard = ({ title, subtitle, className = "", children }) => {
  return (
    <section className={`section-card ${className}`.trim()}>
      <div className="section-card__header">
        <h2>{title}</h2>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      <div className="section-card__body">{children}</div>
    </section>
  );
};
