/** "2026-03-05" -> "jue 5 mar" */
export function fmtDay(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y!, m! - 1, d!).toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" });
}
/** Rango de fechas del viaje: "5 mar – 12 mar 2026" */
export function fmtRange(start: string, end: string) {
  const f = (iso: string, year: boolean) => {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y!, m! - 1, d!).toLocaleDateString("es-ES", { day: "numeric", month: "short", ...(year && { year: "numeric" }) });
  };
  return start === end ? f(start, true) : `${f(start, false)} – ${f(end, true)}`;
}
/** "2026-03-05T14:30" -> "5 mar, 14:30" */
export function fmtDateTime(s: string) {
  return new Date(s).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
export const isUrl = (s: string) => /^https?:\/\/\S+$/i.test(s.trim());
export const TRIP_EMOJIS = ["✈️", "🏖️", "🏔️", "🚆", "🚗", "🏕️", "🗺️", "🧳", "🌍", "🏝️", "⛵", "🎿", "🚲", "🍹", "📸", "🏛️"];
