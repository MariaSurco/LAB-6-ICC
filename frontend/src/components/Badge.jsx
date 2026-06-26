import "./Badge.css";

const ROLE_LABELS = {
  USER: "Usuario",
  EDITOR: "Editor",
  VIEWER: "Visualizador",
};

export function RoleBadge({ role }) {
  return <span className={`badge badge-role-${role}`}>{ROLE_LABELS[role] || role}</span>;
}

export function StatusBadge({ isActive }) {
  return (
    <span className={`badge ${isActive ? "badge-active" : "badge-inactive"}`}>
      {isActive ? "Activo" : "Inactivo"}
    </span>
  );
}
