import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

export interface Pin { id: string; lat: number; lng: number; day: string; title: string }

/** Mapa OpenStreetMap con las actividades del itinerario; cada marcador lleva el número de su día. */
export default function TripMap({ pins }: { pins: Pin[] }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, { scrollWheelZoom: false }).setView([20, 0], 2);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m);
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    return () => { m.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    const m = map.current, g = layer.current;
    if (!m || !g) return;
    g.clearLayers();
    for (const p of pins) {
      const icon = L.divIcon({ className: "", html: `<span class="map-pin">${p.day}</span>`, iconSize: [28, 28], iconAnchor: [14, 14] });
      const title = document.createElement("span");
      title.textContent = p.title; // textContent: el título lo escriben los usuarios
      L.marker([p.lat, p.lng], { icon }).bindPopup(title).addTo(g);
    }
    if (pins.length) m.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number])), { padding: [30, 30], maxZoom: 15 });
  }, [pins]);

  return <div ref={el} className="trip-map" role="region" aria-label="Mapa de actividades" />;
}
