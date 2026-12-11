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

/** Botón circular translúcido (mismo estilo que el + del dock) con un menú o panel opcional encima. */
export function AddButton({ label, icon, onClick, menu, panel, solo, resetKey }: {
  label: string;
  icon?: ReactNode;
  /** Acción directa. Se ignora si hay `menu` o `panel`. */
  onClick?: () => void;
  menu?: { label: string; onClick: () => void }[];
  /** Contenido libre del popover; recibe una función para cerrarlo. Se monta solo mientras está abierto. */
  panel?: (close: () => void) => ReactNode;
  /** Colocado abajo a la derecha de la pantalla, fuera de un dock. */
  solo?: boolean;
  /** Cuando cambia, el popover se cierra (p. ej. al cambiar de pestaña). */
  resetKey?: unknown;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const popover = !!(menu || panel);

  useEffect(() => setOpen(false), [resetKey]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div className={`dock-add${solo ? " solo" : ""}`} ref={ref}>
      {open && menu && (
        <div className="dock-menu" role="menu">
          {menu.map((m) => (
            <button key={m.label} role="menuitem" onClick={() => { setOpen(false); m.onClick(); }}>{m.label}</button>
          ))}
        </div>
      )}
      {open && panel && <div className="dock-menu dock-panel">{panel(() => setOpen(false))}</div>}
      <button className="dock-plus" aria-label={label} title={label} aria-haspopup={popover ? "true" : undefined} aria-expanded={popover ? open : undefined}
        onClick={() => (popover ? setOpen((o) => !o) : onClick?.())}>
        {icon ?? <PlusIcon />}
      </button>
    </div>
  );
}

/** Barra de pestañas flotante (dock translúcido) con un botón + circular aparte a la derecha. */
export default function Dock<T extends string>({ tabs, value, onChange, add }: {
  tabs: DockTab<T>[]; value: T; onChange: (id: T) => void; add?: DockAdd;
}) {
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
        {add && <AddButton label={add.label} onClick={add.onClick} menu={add.menu} resetKey={value} />}
      </div>
    </>
  );
}
