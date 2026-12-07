import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarIcon, HomeIcon, SettingsIcon, TicketIcon } from "../../components/icons";
import type { LDoc, LocalTripDoc } from "../../db";
import { useGroupMembers } from "../../members";
import { fmtRange } from "./format";
import BookingsTab from "./BookingsTab";
import ItineraryTab from "./ItineraryTab";
import SummaryTab from "./SummaryTab";
import TripModal from "./TripModal";
import type { TripSync } from "./ViajeContent";
import { tripContents } from "./useTrips";

type Tab = "summary" | "itinerary" | "bookings";

export default function TripDetail({ groupId, trip, docs, ts }: { groupId: string; trip: LDoc<"trip">; docs: LocalTripDoc[]; ts: TripSync }) {
  const [tab, setTab] = useState<Tab>("summary");
  const [editing, setEditing] = useState(false);
  const nav = useNavigate();
  const { members, nameOf } = useGroupMembers(groupId);
  const all = tripContents(docs, trip.id);
  // las ideas ya añadidas al itinerario dejan de mostrarse (vuelven si se borra la actividad)
  const usedIdeas = new Set(all.activities.map((a) => a.data.ideaId));
  const contents = { ...all, ideas: all.ideas.filter((i) => !usedIdeas.has(i.id)) };
  const d = trip.data;
  const onChange = () => void ts.sync();

  const tabs: { id: Tab; label: string; icon: ReactNode }[] = [
    { id: "summary", label: "Resumen", icon: <HomeIcon /> },
    { id: "itinerary", label: "Itinerario", icon: <CalendarIcon /> },
    { id: "bookings", label: "Reservas", icon: <TicketIcon /> },
  ];

  return (
    <>
      <div className="trip-head">
        <div className="exp-main">
          <strong>{d.emoji} {d.name}</strong>
          <span className="exp-detail">{fmtRange(d.startDate, d.endDate)}</span>
        </div>
        <button className="icon-btn" aria-label="Editar viaje" onClick={() => setEditing(true)}><SettingsIcon /></button>
      </div>

      {tab === "summary" && <SummaryTab groupId={groupId} trip={trip} {...contents} members={members} nameOf={nameOf} onChange={onChange} />}
      {tab === "itinerary" && <ItineraryTab groupId={groupId} trip={trip} {...contents} onChange={onChange} />}
      {tab === "bookings" && <BookingsTab groupId={groupId} trip={trip} bookings={contents.bookings} onChange={onChange} />}

      <div className="tabbar-spacer" />
      <nav className="tabbar" aria-label="Secciones">
        {tabs.map((t) => (
          <button key={t.id} className={tab === t.id ? "active" : ""} onClick={() => setTab(t.id)} aria-current={tab === t.id}>
            {t.icon}<span>{t.label}</span>
          </button>
        ))}
      </nav>

      <TripModal target={editing ? trip : null} groupId={groupId} exportable={{ ideas: contents.ideas, activities: contents.activities }} onClose={() => setEditing(false)} onSaved={onChange}
        onDeleted={() => nav(`/g/${groupId}/viajeco`, { replace: true })} />
    </>
  );
}
