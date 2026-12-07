import type { Attachment } from "@coperoco/shared";
import { useEffect, useState } from "react";
import { api } from "../../api";
import Modal from "../../components/Modal";
import { PaperclipIcon } from "../../components/icons";

/** Botón de un adjunto: lo descarga (con sesión) y lo muestra en un visor. */
export function AttachmentButton({ groupId, att }: { groupId: string; att: Attachment }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    let revoked = false, made = "";
    setError(""); setUrl("");
    api.tripFile(groupId, att.id)
      .then((blob) => { if (!revoked) { made = URL.createObjectURL(blob); setUrl(made); } })
      .catch(() => setError("No se pudo cargar el archivo (¿sin conexión?)"));
    return () => { revoked = true; if (made) URL.revokeObjectURL(made); };
  }, [open, groupId, att.id]);

  return (
    <>
      <button type="button" className="att-chip" onClick={() => setOpen(true)}><PaperclipIcon /> {att.name}</button>
      <Modal open={open} onClose={() => setOpen(false)} title={att.name}>
        {error && <p className="error">{error}</p>}
        {!url && !error && <p className="muted">Cargando…</p>}
        {url && att.mime === "application/pdf" && <iframe className="att-view" src={url} title={att.name} />}
        {url && att.mime !== "application/pdf" && <img className="att-view" src={url} alt={att.name} />}
        {url && <a className="link" href={url} download={att.name}>Descargar</a>}
      </Modal>
    </>
  );
}
