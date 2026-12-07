import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState, type CSSProperties } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { AppId } from "@coperoco/shared";
import { api } from "../api";
import { APPS, DEFAULT_GROUP_EMOJI } from "../apps/registry";
import { accentVars } from "../color";
import GroupSettings from "../components/GroupSettings";
import Header from "../components/Header";
import Modal from "../components/Modal";
import { BackIcon, PlusIcon, SettingsIcon } from "../components/icons";
import { db } from "../db";
import { refreshGroups } from "../groups";

/** Pantalla de un grupo: las apps disponibles + ajustes del grupo. */
export default function GroupPage() {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const group = useLiveQuery(() => db.groups.get(id), [id]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [picked, setPicked] = useState<Set<AppId>>(new Set());
  const [pickError, setPickError] = useState("");
  const enabled = group?.apps ?? [];

  function openPicker() {
    setPicked(new Set(enabled)); setPickError(""); setPickerOpen(true);
  }
  async function savePicker() {
    if (!group) return;
    setPickError("");
    try {
      const apps = APPS.map((a) => a.id).filter((a) => picked.has(a)); // orden del registro
      const g = await api.updateGroup(id, { name: group.name, emoji: group.emoji, apps });
      await db.groups.update(id, { apps: g.apps });
      setPickerOpen(false);
    } catch (err) {
      setPickError(err instanceof Error && err.message !== "Failed to fetch" ? err.message : "Necesitas conexión para guardar");
    }
  }

  // Al abrir: refresca los grupos; si ya no existe (expulsado, borrado) vuelve al listado.
  useEffect(() => {
    refreshGroups()
      .then(async () => { if (!(await db.groups.get(id))) nav("/", { replace: true }); })
      .catch(() => {}); // sin red: se usa lo local
  }, [id, nav]);

  return (
    <>
      <Header
        left={<Link className="icon-btn" to="/" aria-label="Volver"><BackIcon /></Link>}
        title={group ? `${group.emoji ?? DEFAULT_GROUP_EMOJI} ${group.name}` : "…"}
        right={<button className="icon-btn" aria-label="Ajustes del grupo" onClick={() => setSettingsOpen(true)}><SettingsIcon /></button>}
      />
      <main>
        {group && enabled.length === 0 ? (
          <div className="welcome">
            <p>
              ¡Bienvenido al dashboard principal de tu grupo de {group.name}! Añade aplicaciones compartidas a tu grupo para gestionar
              tu lista de la compra, tus gastos, tus favores, tus viajes y mucho más.
            </p>
            <button onClick={openPicker}><PlusIcon /> Añadir aplicaciones</button>
          </div>
        ) : (
          <>
            <div className="row between">
              <h2>Aplicaciones</h2>
              <button className="link" onClick={openPicker}>Añadir / quitar</button>
            </div>
            <div className="tiles">
              {APPS.filter((a) => enabled.includes(a.id)).map((app) => (
                <Link key={app.id} to={`/g/${id}/${app.id}`} className="tile" style={accentVars(app.color) as CSSProperties}>
                  <img className="tile-logo" src={app.logo} alt="" />
                  <span className="tile-name">{app.name}</span>
                  <span className="tile-tagline">{app.tagline}</span>
                  <span className="tile-meta">{!app.ready ? "Próximamente" : app.Badge ? <app.Badge groupId={id} /> : "Abrir"}</span>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
      <Modal open={pickerOpen} onClose={() => setPickerOpen(false)} title="Aplicaciones del grupo">
        <div className="stack">
          <ul className="check-list">
            {APPS.map((app) => (
              <li key={app.id}>
                <label>
                  <input
                    type="checkbox" checked={picked.has(app.id)}
                    onChange={() => setPicked((p) => { const n = new Set(p); if (n.has(app.id)) n.delete(app.id); else n.add(app.id); return n; })}
                  />
                  <img className="picker-logo" src={app.logo} alt="" />
                  <span><strong>{app.name}</strong><br /><small className="muted">{app.tagline}{!app.ready && " · próximamente"}</small></span>
                </label>
              </li>
            ))}
          </ul>
          {pickError && <p className="error">{pickError}</p>}
          <button onClick={savePicker}>Guardar</button>
        </div>
      </Modal>
      <GroupSettings groupId={id} open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
