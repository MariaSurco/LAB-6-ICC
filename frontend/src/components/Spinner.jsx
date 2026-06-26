import "./Spinner.css";

export default function Spinner({ size = 32 }) {
  return (
    <div className="spinner-wrap" role="status" aria-label="Cargando">
      <div className="spinner" style={{ width: size, height: size }} />
    </div>
  );
}
