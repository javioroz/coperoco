import { useEffect, useRef, useState, type ReactNode } from "react";
import { PlusIcon } from "./icons";

export interface DockTab<T extends string> { id: T; label: string; icon: ReactNode }

export interface DockAdd {
  /** Texto accesible del botón +. */
  label: string;
  /** Acción directa. Si hay `menu`, se ignora. */
  onClick?: () => void;
  /** Si se indica, el + abre un pequeño menú para elegir qué crear. */
  menu?: { label: string; onClick: () => void }[];
}

/** Barra de pestañas flotante (dock translúcido) con un botón + circular aparte a la derecha. */
export default function Dock<T extends string>({ tabs, value, onChange, add }: {
  tabs: DockTab<T>[]; value: T; onChange: (id: T) => void; add?: DockAdd;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const addRef = useRef<HTMLDivElement>(null);

  // el menú se cierra al cambiar de pestaña, al pulsar fuera o con Escape
  useEffect(() => setMenuOpen(false), [value]);
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => { if (!addRef.current?.contains(e.target as Node)) setMenuOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [menuOpen]);

  return (
    <>
      <div className="dock-spacer" />
      <div className="dock-wrap">
        <nav className="dock" aria-label="Secciones">
          {tabs.map((t) => (
            <button key={t.id} className={t.id === value ? "active" : ""} onClick={() => onChange(t.id)} aria-current={t.id === value}>
              {t.icon}<span>{t.label}</span>
            </button>
          ))}
        </nav>
        {add && (
          <div className="dock-add" ref={addRef}>
            {menuOpen && add.menu && (
              <div className="dock-menu" role="menu">
                {add.menu.map((m) => (
                  <button key={m.label} role="menuitem" onClick={() => { setMenuOpen(false); m.onClick(); }}>{m.label}</button>
                ))}
              </div>
            )}
            <button className="dock-plus" aria-label={add.label} title={add.label} aria-haspopup={add.menu ? "menu" : undefined} aria-expanded={add.menu ? menuOpen : undefined}
              onClick={() => (add.menu ? setMenuOpen((o) => !o) : add.onClick?.())}>
              <PlusIcon />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
