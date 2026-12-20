// Small presentational pieces reused across pages.

export function Field({ label, name, error, children, hint }) {
  return (
    <label className="field" htmlFor={name}>
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && (
        <span className="field-error" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

export function Disclaimer({ text }) {
  return (
    <p className="disclaimer">
      <strong>Disclaimer: </strong>
      {text ||
        'LawFlow AI gives general legal information only. It is not legal advice and does not replace a qualified lawyer.'}
    </p>
  );
}

export function Notice({ kind = 'info', children }) {
  if (!children) return null;
  return <div className={`notice notice-${kind}`}>{children}</div>;
}
