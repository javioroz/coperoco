import { BOOKING_TYPES, type BookingType } from "@coperoco/shared";
import { useState } from "react";
import { PlusIcon } from "../../components/icons";
import type { LDoc } from "../../db";
import { AttachmentButton } from "./Attachments";
import BookingModal, { END_LABEL, type BookingTarget } from "./BookingModal";
import { fmtDateTime, isUrl } from "./format";

const SECTIONS: Record<BookingType, { title: string; empty: string }> = {
  transporte: { title: "Transportes", empty: "Vuelos, trenes, autobuses, coches de alquiler…" },
  alojamiento: { title: "Alojamientos", empty: "Hoteles, apartamentos, hostels…" },
  otros: { title: "Otros", empty: "Entradas, excursiones, restaurantes…" },
};

export default function BookingsTab({ groupId, trip, bookings, onChange }: {
  groupId: string; trip: LDoc<"trip">; bookings: LDoc<"booking">[]; onChange: () => void;
}) {
  const [target, setTarget] = useState<BookingTarget | null>(null);

  return (
    <>
      {BOOKING_TYPES.map((type) => {
        const list = bookings.filter((b) => b.data.type === type).sort((a, b) => a.data.start.localeCompare(b.data.start) || a.id.localeCompare(b.id));
        return (
          <section key={type}>
            <div className="row between">
              <h3 className="section-title" style={{ margin: 0 }}>{SECTIONS[type].title}</h3>
              <button className="round-btn" aria-label={`Añadir a ${SECTIONS[type].title}`} title="Añadir" onClick={() => setTarget({ type })}><PlusIcon /></button>
            </div>
            <ul className="cards">
              {list.map((b) => (
                <li key={b.id} className="idea-card">
                  <button className="idea-main" onClick={() => setTarget(b)}>
                    <span className="exp-desc">{b.data.title}</span>
                    <span className="exp-detail">{fmtDateTime(b.data.start)} → {fmtDateTime(b.data.end)}</span>
                    {b.data.code && <span className="exp-detail">Código: <strong>{b.data.code}</strong></span>}
                    {b.data.description && <span className="exp-detail">{b.data.description}</span>}
                  </button>
                  {b.data.provider && (isUrl(b.data.provider)
                    ? <a className="link" href={b.data.provider} target="_blank" rel="noopener noreferrer">{b.data.provider}</a>
                    : <span className="exp-detail">{b.data.provider}</span>)}
                  {b.data.attachments.length > 0 && (
                    <div className="att-row">{b.data.attachments.map((a) => <AttachmentButton key={a.id} groupId={groupId} att={a} />)}</div>
                  )}
                </li>
              ))}
              {list.length === 0 && <li className="muted"><small>{SECTIONS[type].empty}</small></li>}
            </ul>
          </section>
        );
      })}
      <BookingModal target={target} groupId={groupId} trip={trip} onClose={() => setTarget(null)} onChange={onChange} />
    </>
  );
}
