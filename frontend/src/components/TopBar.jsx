import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";
import "./TopBar.css";

export default function TopBar({ title }) {
  const { admin, logout } = useAuth();

  return (
    <header className="topbar">
      <h2>{title}</h2>
      <div className="topbar-actions">
        <div className="topbar-admin">
          <Avatar name={admin?.username} size="sm" />
          <span className="text-soft">{admin?.username}</span>
        </div>
        <button className="topbar-logout" onClick={logout} aria-label="Cerrar sesion">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
