import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import Avatar from "../components/Avatar";
import { RoleBadge, StatusBadge } from "../components/Badge";
import Button from "../components/Button";
import Card from "../components/Card";
import Modal from "../components/Modal";
import Spinner from "../components/Spinner";
import { deleteUser, getUser } from "../services/users";

function formatDate(isoString) {
  return new Date(isoString).toLocaleString("es-PE", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function UserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    getUser(id)
      .then(setUser)
      .catch(() => toast.error("No se pudo cargar el usuario"))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    try {
      await deleteUser(id);
      toast.success("Usuario eliminado correctamente");
      navigate("/usuarios");
    } catch {
      toast.error("No se pudo eliminar el usuario");
    }
  }

  if (loading) return <Spinner />;
  if (!user) return null;

  return (
    <div>
      <Button variant="ghost" onClick={() => navigate("/usuarios")} icon={<ArrowLeft size={18} />}>
        Volver a usuarios
      </Button>

      <Card style={{ marginTop: "var(--space-4)", maxWidth: 640 }}>
        <div className="flex-row" style={{ marginBottom: "var(--space-5)" }}>
          <Avatar src={user.profile_image_url} name={user.full_name} size="xl" />
          <div>
            <h2>{user.full_name}</h2>
            <p className="text-muted">@{user.username}</p>
            <div className="flex-row" style={{ marginTop: "var(--space-2)" }}>
              <RoleBadge role={user.role} />
              <StatusBadge isActive={user.is_active} />
            </div>
          </div>
        </div>

        <div className="form-grid">
          <div>
            <p className="text-soft" style={{ fontWeight: 500 }}>Correo electronico</p>
            <p>{user.email}</p>
          </div>
          <div>
            <p className="text-soft" style={{ fontWeight: 500 }}>Telefono</p>
            <p>{user.phone || "No registrado"}</p>
          </div>
          <div>
            <p className="text-soft" style={{ fontWeight: 500 }}>Creado</p>
            <p>{formatDate(user.created_at)}</p>
          </div>
          <div>
            <p className="text-soft" style={{ fontWeight: 500 }}>Ultima actualizacion</p>
            <p>{formatDate(user.updated_at)}</p>
          </div>
        </div>

        <div className="flex-row" style={{ justifyContent: "flex-end", marginTop: "var(--space-6)" }}>
          <Button variant="secondary" onClick={() => navigate(`/usuarios/${id}/editar`)} icon={<Pencil size={16} />}>
            Editar
          </Button>
          <Button variant="danger" onClick={() => setConfirmOpen(true)} icon={<Trash2 size={16} />}>
            Eliminar
          </Button>
        </div>
      </Card>

      <Modal
        open={confirmOpen}
        title="Eliminar usuario"
        message={`¿Seguro que deseas eliminar a ${user.full_name}? Esta accion no se puede deshacer.`}
        confirmLabel="Eliminar"
        danger
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
