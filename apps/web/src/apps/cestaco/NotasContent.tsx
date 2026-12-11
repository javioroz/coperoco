import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../../api";
import { CartIcon, NoteIcon } from "../../components/icons";
import SyncButton from "../../components/SyncButton";
import { db } from "../../db";
import { useLiveQuery } from "dexie-react-hooks";
import type { GroupContentProps } from "../registry";
import ShoppingTab from "./CestaContent";
import NotesTab from "./NotesTab";
import { syncNotes } from "./notesSync";

type Tab = "shopping" | "notes";

/** NotasCo: pestañas «Compra» (lista de la compra) y «Notas» (markdown). */
export default function NotasContent(props: GroupContentProps) {
  const [tab, setTab] = useState<Tab>("shopping");
  return (
    <>
      {tab === "shopping" ? <ShoppingTab {...props} /> : <NotasPane {...props} />}
      <div className="tabbar-spacer" />
      <nav className="tabbar" aria-label="Secciones">
        <button className={tab === "shopping" ? "active" : ""} onClick={() => setTab("shopping")} aria-current={tab === "shopping"}><CartIcon /><span>Compra</span></button>
        <button className={tab === "notes" ? "active" : ""} onClick={() => setTab("notes")} aria-current={tab === "notes"}><NoteIcon /><span>Notas</span></button>
      </nav>
    </>
  );
}

function NotasPane({ group, onGone }: GroupContentProps) {
  const id = group.id;
  const pending = useLiveQuery(() => db.notes.where("[groupId+dirty]").equals([id, 1]).count(), [id]);
  const [status, setStatus] = useState<"idle" | "syncing" | "offline" | "error">("idle");

  const sync = useCallback(async () => {
    setStatus("syncing");
    try {
      await syncNotes(id);
      setStatus("idle");
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.status === 404) return onGone();
        setStatus("error");
      } else setStatus("offline");
    }
  }, [id, onGone]);

  useEffect(() => {
    void sync();
    window.addEventListener("online", sync);
    return () => window.removeEventListener("online", sync);
  }, [sync]);

  return (
    <>
      <SyncButton status={status} pending={pending ?? 0} onClick={sync} />
      <NotesTab groupId={id} onSaved={() => void sync()} />
    </>
  );
}
