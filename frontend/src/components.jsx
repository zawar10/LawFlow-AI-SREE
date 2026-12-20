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

export function Notice({ kind = 'info', children }) {
  if (!children) return null;
  return <div className={`notice notice-${kind}`}>{children}</div>;
}
