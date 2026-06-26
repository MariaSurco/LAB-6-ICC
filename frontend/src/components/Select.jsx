import "./Input.css";

export default function Select({ label, error, id, children, ...rest }) {
  const selectId = id || rest.name;
  return (
    <div className="field">
      {label && <label htmlFor={selectId}>{label}</label>}
      <select id={selectId} className={`select ${error ? "input-error" : ""}`} {...rest}>
        {children}
      </select>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
