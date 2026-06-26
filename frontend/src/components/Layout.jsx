import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

const TITLES = {
  "/": "Panel",
  "/usuarios": "Usuarios",
  "/usuarios/nuevo": "Nuevo usuario",
};

function resolveTitle(pathname) {
  if (TITLES[pathname]) return TITLES[pathname];
  if (pathname.endsWith("/editar")) return "Editar usuario";
  if (pathname.startsWith("/usuarios/")) return "Detalle de usuario";
  return "Admin · Usuarios";
}

export default function Layout() {
  const { pathname } = useLocation();

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <TopBar title={resolveTitle(pathname)} />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
