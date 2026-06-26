import { CheckCircle2, UserCog, Users as UsersIcon, UserCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../components/Avatar";
import Card from "../components/Card";
import { RoleBadge, StatusBadge } from "../components/Badge";
import Spinner from "../components/Spinner";
import { listUsers } from "../services/users";

export default function Dashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listUsers({ limit: 100 })
      .then((data) => setUsers(data.items))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const total = users.length;
  const active = users.filter((user) => user.is_active).length;
  const editors = users.filter((user) => user.role === "EDITOR").length;
  const recent = [...users]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  const stats = [
    { label: "Total de usuarios", value: total, icon: UsersIcon },
    { label: "Usuarios activos", value: active, icon: UserCheck },
    { label: "Editores", value: editors, icon: UserCog },
    { label: "Tasa de actividad", value: total ? `${Math.round((active / total) * 100)}%` : "0%", icon: CheckCircle2 },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Panel</h1>
          <p>Resumen general de los usuarios registrados</p>
        </div>
      </div>

      <div className="grid grid-stats" style={{ marginBottom: "var(--space-6)" }}>
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <Icon size={28} color="var(--primary)" />
            <h2 style={{ marginTop: "var(--space-3)" }}>{value}</h2>
            <p className="text-soft">{label}</p>
          </Card>
        ))}
      </div>

      <Card>
        <div className="flex-between" style={{ marginBottom: "var(--space-4)" }}>
          <h3>Usuarios recientes</h3>
          <Link to="/usuarios" className="text-soft">
            Ver todos
          </Link>
        </div>
        <table className="users-table">
          <tbody>
            {recent.map((user) => (
              <tr key={user.id}>
                <td>
                  <div className="flex-row">
                    <Avatar src={user.profile_image_url} name={user.full_name} size="sm" />
                    <span>{user.full_name}</span>
                  </div>
                </td>
                <td className="text-muted">{user.email}</td>
                <td>
                  <RoleBadge role={user.role} />
                </td>
                <td>
                  <StatusBadge isActive={user.is_active} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
