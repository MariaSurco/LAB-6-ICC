import "./Avatar.css";

const SIZES = { sm: 32, md: 48, lg: 80, xl: 120 };

function getInitials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] || "";
  const second = parts[1]?.[0] || "";
  return (first + second).toUpperCase();
}

export default function Avatar({ src, name, size = "md" }) {
  const px = SIZES[size] || SIZES.md;
  const style = { width: px, height: px, fontSize: px * 0.36 };

  if (src) {
    return (
      <img
        className="avatar avatar-img"
        style={style}
        src={src}
        alt={`Foto de perfil de ${name || "usuario"}`}
      />
    );
  }

  return (
    <div className="avatar avatar-fallback" style={style} aria-label={`Iniciales de ${name || "usuario"}`}>
      {getInitials(name)}
    </div>
  );
}
