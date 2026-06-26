import "./Modal.css";
import Button from "./Button";

export default function Modal({ open, title, message, onConfirm, onCancel, confirmLabel = "Confirmar", danger = false }) {
  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-box" onClick={(event) => event.stopPropagation()}>
        <h3>{title}</h3>
        <p className="text-soft">{message}</p>
        <div className="modal-actions">
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
          <Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
