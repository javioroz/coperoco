import { useLiveQuery } from "dexie-react-hooks";
import { useEffect } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import AppTheme from "../apps/AppLayout";
import { getApp } from "../apps/registry";
import Header from "../components/Header";
import { BackIcon } from "../components/icons";
import { db } from "../db";
import { refreshGroups } from "../groups";

/** Una app (cesta, gastos…) dentro de un grupo: /g/:id/:appId */
export default function AppPage() {
  const { id = "", appId } = useParams();
  const app = getApp(appId);
  const nav = useNavigate();
  const group = useLiveQuery(() => db.groups.get(id), [id]);

  useEffect(() => {
    refreshGroups()
      .then(async () => { if (!(await db.groups.get(id))) nav("/", { replace: true }); })
      .catch(() => {}); // sin red: se usa lo local
  }, [id, nav]);

  if (!app) return <Navigate to={`/g/${id}`} replace />;

  return (
    <AppTheme app={app}>
      <Header
        left={<Link className="icon-btn" to={`/g/${id}`} aria-label="Volver al grupo"><BackIcon /></Link>}
        title={<span className="brand"><img src={app.logo} alt="" />{group ? `${app.name} · ${group.name}` : app.name}</span>}
      />
      <main>
        {group && <app.Content group={group} onGone={() => { void db.groups.delete(id); nav("/", { replace: true }); }} />}
      </main>
    </AppTheme>
  );
}
