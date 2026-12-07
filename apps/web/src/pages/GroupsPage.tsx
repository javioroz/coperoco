import { useLiveQuery } from "dexie-react-hooks";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DEFAULT_GROUP_EMOJI, GROUP_EMOJIS } from "../apps/registry";
import { logos } from "../assets/logos";
import { api } from "../api";
import EmojiPicker from "../components/EmojiPicker";
import Header from "../components/Header";
import { PlusIcon } from "../components/icons";
import Modal from "../components/Modal";
import UserMenu from "../components/UserMenu";
import { db } from "../db";
import { refreshGroups } from "../groups";

export default function GroupsPage() {
  const groups = useLiveQuery(() => db.groups.toArray(), []);

  const [modalOpen, setModalOpen] = useState(false);
  const [tab, setTab] = useState<"create" | "join">("create");
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState(DEFAULT_GROUP_EMOJI);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const nav = useNavigate();

  useEffect(() => { refreshGroups().catch(() => {}); }, []); // sin red: se usa lo local

  function closeModal() { setModalOpen(false); setError(""); }

  async function create(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const g = await api.createGroup({ id: crypto.randomUUID(), name, emoji });
      await db.groups.put(g);
      setName(""); setEmoji(DEFAULT_GROUP_EMOJI); setModalOpen(false);
      nav(`/g/${g.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "error");
    }
  }

  function join(e: FormEvent) {
    e.preventDefault();
    const c = code.trim();
    setCode(""); setModalOpen(false);
    nav(`/join/${encodeURIComponent(c)}`);
  }

  return (
    <>
      <Header
        title={<span className="brand"><img src={logos.coperoco} alt="" />CoPeroCo</span>}
        right={<UserMenu />}
      />
      <main className="with-fab">
        <h2>Mis grupos</h2>
        <ul className="cards">
          {groups?.map((g) => (
            <li key={g.id}>
              <Link to={`/g/${g.id}`} className="group-card">
                <span className="group-emoji">{g.emoji ?? DEFAULT_GROUP_EMOJI}</span>
                <span className="group-name">{g.name}</span>
              </Link>
            </li>
          ))}
          {groups?.length === 0 && <li className="muted">Aún no tienes grupos. Pulsa + para crear uno o unirte a uno.</li>}
        </ul>
      </main>

      <button className="fab" aria-label={"Crear o unirse a un grupo"} onClick={() => setModalOpen(true)}>
        <PlusIcon />
      </button>

      <Modal open={modalOpen} onClose={closeModal} title="Añadir grupo">
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === "create"} className={tab === "create" ? "active" : ""} onClick={() => { setTab("create"); setError(""); }}>Crear</button>
          <button role="tab" aria-selected={tab === "join"} className={tab === "join" ? "active" : ""} onClick={() => { setTab("join"); setError(""); }}>Unirme</button>
        </div>

        {tab === "create" ? (
          <form onSubmit={create} className="stack">
            <EmojiPicker emojis={GROUP_EMOJIS} value={emoji} onChange={setEmoji} />
            <input placeholder="Nombre" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} />
            <button>Crear grupo</button>
          </form>
        ) : (
          <form onSubmit={join} className="stack">
            <input placeholder="Código de invitación" value={code} onChange={(e) => setCode(e.target.value)} required autoCapitalize="characters" />
            <button>Unirme</button>
          </form>
        )}
        {error && <p className="error">{error}</p>}
      </Modal>
    </>
  );
}
