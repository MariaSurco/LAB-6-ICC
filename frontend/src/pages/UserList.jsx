import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import Avatar from "../components/Avatar";
import { RoleBadge, StatusBadge } from "../components/Badge";
import Button from "../components/Button";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import Input from "../components/Input";
import Modal from "../components/Modal";
import Spinner from "../components/Spinner";
import { deleteUser, listUsers } from "../services/users";

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString("es-PE", { year: "numeric", month: "short", day: "numeric" });
}

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [lastKey, setLastKey] = useState(null);
  const [keyHistory, setKeyHistory] = useState([null]);
  const [loading, setLoading] = useState(true);
  const [pendingDelete, setPendingDelete] = useState(null);
  const navigate = useNavigate();

  async function loadUsers(currentKey = null) {
    setLoading(true);
    try {
      const data = await listUsers({ search, lastKey: currentKey, limit: 10 });
      setUsers(data.items);
      setLastKey(data.last_key);
    } catch {
      toast.error("No se pudo cargar la lista de usuarios");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setKeyHistory([null]);
    loadUsers(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  function goNext() {
    if (!lastKey) return;
    setKeyHistory((history) => [...history, lastKey]);
    loadUsers(lastKey);
  }

  function goPrev() {
    if (keyHistory.length <= 1) return;
    const newHistory = keyHistory.slice(0, -1);
    setKeyHistory(newHistory);
    loadUsers(newHistory[newHistory.length - 1]);
  }

  async function confirmDelete() {
    try {
      await deleteUser(pendingDelete.id);
      toast.success("Usuario eliminado correctamente");
      setPendingDelete(null);
      loadUsers(keyHistory[keyHistory.length - 1]);
    } catch {
      toast.error("No se pudo eliminar el usuario");
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Usuarios</h1>
          <p>Administra las cuentas registradas en la plataforma</p>
        </div>
        <Button onClick={() => navigate("/usuarios/nuevo")} icon={<Plus size={18} />}>
          Nuevo usuario
        </Button>
      </div>

      <Card style={{ marginBottom: "var(--space-5)" }}>
        <div className="flex-row" style={{ maxWidth: 360 }}>
          <Search size={18} color="var(--text-muted)" />
          <Input
            placeholder="Buscar por nombre, usuario o correo..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            style={{ marginBottom: 0 }}
          />
        </div>
      </Card>

      {loading ? (
        <Spinner />
      ) : users.length === 0 ? (
        <EmptyState
          title="Aun no hay usuarios"
          message="Crea el primer usuario para empezar a administrar tu equipo."
          actionLabel="Crear usuario"
          onAction={() => navigate("/usuarios/nuevo")}
        />
      ) : (
        <>
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Creado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <Link to={`/usuarios/${user.id}`} className="flex-row" style={{ color: "var(--text)" }}>
                        <Avatar src={user.profile_image_url} name={user.full_name} size="sm" />
                        <span>{user.full_name}</span>
                      </Link>
                    </td>
                    <td className="text-muted">{user.email}</td>
                    <td>
                      <RoleBadge role={user.role} />
                    </td>
                    <td>
                      <StatusBadge isActive={user.is_active} />
                    </td>
                    <td className="text-muted">{formatDate(user.created_at)}</td>
                    <td>
                      <div className="flex-row">
                        <button
                          className="icon-btn"
                          aria-label={`Editar ${user.full_name}`}
                          onClick={() => navigate(`/usuarios/${user.id}/editar`)}
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          className="icon-btn icon-btn-danger"
                          aria-label={`Eliminar ${user.full_name}`}
                          onClick={() => setPendingDelete(user)}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex-row" style={{ justifyContent: "flex-end", marginTop: "var(--space-4)" }}>
            <Button variant="secondary" onClick={goPrev} disabled={keyHistory.length <= 1}>
              Anterior
            </Button>
            <Button variant="secondary" onClick={goNext} disabled={!lastKey}>
              Siguiente
            </Button>
          </div>
        </>
      )}

      <Modal
        open={!!pendingDelete}
        title="Eliminar usuario"
        message={`¿Seguro que deseas eliminar a ${pendingDelete?.full_name}? Esta accion no se puede deshacer.`}
        confirmLabel="Eliminar"
        danger
        onCancel={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
