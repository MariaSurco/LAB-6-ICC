import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import Button from "../components/Button";
import Card from "../components/Card";
import ImageUploader from "../components/ImageUploader";
import Input from "../components/Input";
import Select from "../components/Select";
import Spinner from "../components/Spinner";
import { createUser, getUser, updateUser } from "../services/users";

const EMPTY_FORM = {
  username: "",
  email: "",
  full_name: "",
  phone: "",
  role: "USER",
  is_active: true,
};

export default function UserForm() {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [initialPreview, setInitialPreview] = useState(null);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEditing) return;
    getUser(id)
      .then((user) => {
        setForm({
          username: user.username,
          email: user.email,
          full_name: user.full_name,
          phone: user.phone || "",
          role: user.role,
          is_active: user.is_active,
        });
        setInitialPreview(user.profile_image_url || null);
      })
      .catch(() => toast.error("No se pudo cargar el usuario"))
      .finally(() => setLoading(false));
  }, [id, isEditing]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      if (isEditing) {
        await updateUser(id, form, imageFile);
        toast.success("Usuario actualizado correctamente");
      } else {
        await createUser(form, imageFile);
        toast.success("Usuario creado correctamente");
      }
      navigate("/usuarios");
    } catch (error) {
      const message = error.response?.data?.detail || "No se pudo guardar el usuario";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{isEditing ? "Editar usuario" : "Nuevo usuario"}</h1>
          <p>{isEditing ? "Actualiza los datos del usuario" : "Completa los datos para crear una cuenta"}</p>
        </div>
      </div>

      <Card style={{ maxWidth: 720 }}>
        <form onSubmit={handleSubmit}>
          <ImageUploader initialPreview={initialPreview} onFileSelected={setImageFile} />

          <div className="form-grid" style={{ marginTop: "var(--space-5)" }}>
            <Input
              label="Nombre de usuario"
              name="username"
              value={form.username}
              onChange={handleChange}
              required
            />
            <Input
              label="Correo electronico"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
            />
            <Input
              label="Nombre completo"
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              required
            />
            <Input label="Telefono" name="phone" value={form.phone} onChange={handleChange} />
            <Select label="Rol" name="role" value={form.role} onChange={handleChange}>
              <option value="USER">Usuario</option>
              <option value="EDITOR">Editor</option>
              <option value="VIEWER">Visualizador</option>
            </Select>
            <div className="field">
              <label htmlFor="is_active">Estado</label>
              <label className="flex-row" style={{ marginTop: 8 }}>
                <input
                  type="checkbox"
                  id="is_active"
                  name="is_active"
                  checked={form.is_active}
                  onChange={handleChange}
                />
                <span className="text-soft">Usuario activo</span>
              </label>
            </div>
          </div>

          <div className="flex-row" style={{ justifyContent: "flex-end", marginTop: "var(--space-5)" }}>
            <Button variant="secondary" type="button" onClick={() => navigate("/usuarios")}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
