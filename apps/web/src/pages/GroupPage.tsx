import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState, type CSSProperties } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { APPS, DEFAULT_GROUP_EMOJI } from "../apps/registry";
import { accentVars } from "../color";
import GroupSettings from "../components/GroupSettings";
import Header from "../components/Header";
import { BackIcon, SettingsIcon } from "../components/icons";
import { db } from "../db";
import { refreshGroups } from "../groups";

/** Pantalla de un grupo: las apps disponibles + ajustes del grupo. */
export default function GroupPage() {
  const { id = "" } = useParams();
  const nav = useNavigate();
  const group = useLiveQuery(() => db.groups.get(id), [id]);
  const [settingsOpen, setSettingsOpen] = useState(false);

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
        <h2>Aplicaciones</h2>
        <div className="tiles">
          {APPS.map((app) => (
            <Link key={app.id} to={`/g/${id}/${app.id}`} className="tile" style={accentVars(app.color) as CSSProperties}>
              <img className="tile-logo" src={app.logo} alt="" />
              <span className="tile-name">{app.name}</span>
              <span className="tile-tagline">{app.tagline}</span>
              <span className="tile-meta">{!app.ready ? "Próximamente" : app.Badge ? <app.Badge groupId={id} /> : "Abrir"}</span>
            </Link>
          ))}
        </div>
      </main>
      <GroupSettings groupId={id} open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
