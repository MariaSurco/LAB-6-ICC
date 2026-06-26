import { Camera } from "lucide-react";
import { useRef, useState } from "react";
import "./ImageUploader.css";

const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;

export default function ImageUploader({ initialPreview = null, onFileSelected }) {
  const [preview, setPreview] = useState(initialPreview);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  function handleFile(file) {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Formato no soportado. Usa jpg, png o webp.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("La imagen supera los 5MB permitidos.");
      return;
    }
    setError("");
    setPreview(URL.createObjectURL(file));
    onFileSelected(file);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragOver(false);
    handleFile(event.dataTransfer.files?.[0]);
  }

  return (
    <div>
      <div
        className={`image-uploader ${dragOver ? "image-uploader-active" : ""}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        aria-label="Subir imagen de perfil"
      >
        {preview ? (
          <div className="image-uploader-preview">
            <img src={preview} alt="Vista previa de la imagen seleccionada" />
            <span className="image-uploader-change">Cambiar</span>
          </div>
        ) : (
          <>
            <Camera size={40} color="var(--terracotta-400)" />
            <p>Arrastra una imagen o haz clic para seleccionar</p>
            <span className="text-muted">JPG, PNG o WEBP — máx. 5MB</span>
          </>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(event) => handleFile(event.target.files?.[0])}
      />
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
