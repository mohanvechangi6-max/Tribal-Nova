import { useEffect } from "react";
import { CircleMarker, GeoJSON, MapContainer, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export const LAYER_COLORS = {
  villages: "#059669",
  hospitals: "#dc2626",
  schools: "#2563eb",
  agriculture: "#d97706",
  government: "#7c3aed",
};

function FitToMandal({ mandal }) {
  const map = useMap();
  useEffect(() => {
    const { south, west, north, east } = mandal.bounds;
    map.fitBounds([[south, west], [north, east]], { padding: [16, 16] });
  }, [map, mandal.key]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

function FlyToSelected({ selected }) {
  const map = useMap();
  useEffect(() => {
    if (!selected) return;
    map.flyTo([selected.latitude, selected.longitude], Math.max(map.getZoom(), 13), { duration: 0.6 });
  }, [map, selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

function PickPoint({ active, onPick }) {
  useMapEvents({
    click(event) {
      if (active) onPick({ latitude: event.latlng.lat, longitude: event.latlng.lng });
    },
  });
  return null;
}

export default function MandalMap({ mandal, features, selected, onSelect, myLocation, picking, onPick, pickedPoint, labelFor, hqLabel, youLabel, ariaLabel }) {
  return (
    <MapContainer
      center={[mandal.headquarters.latitude, mandal.headquarters.longitude]}
      zoom={11}
      scrollWheelZoom
      className={`h-[420px] w-full rounded-2xl sm:h-[540px] ${picking ? "cursor-crosshair" : ""}`}
      aria-label={ariaLabel}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitToMandal mandal={mandal} />
      <FlyToSelected selected={selected} />
      <PickPoint active={picking} onPick={onPick} />
      {mandal.boundary && (
        <GeoJSON
          key={mandal.key}
          data={mandal.boundary}
          style={{ color: "#065f46", weight: 2, fillColor: "#10b981", fillOpacity: 0.06, dashArray: "6 4" }}
          interactive={false}
        />
      )}
      {features.map((feature) => {
        const isSelected = selected?.id === feature.id;
        const color = LAYER_COLORS[feature.layer] || "#475569";
        return (
          <CircleMarker
            key={feature.id}
            center={[feature.latitude, feature.longitude]}
            radius={isSelected ? 10 : feature.layer === "villages" ? 5 : 7}
            pathOptions={{
              color: feature.source === "official" ? "#111827" : "#ffffff",
              weight: isSelected ? 3 : feature.source === "official" ? 2 : 1.5,
              fillColor: color,
              fillOpacity: 0.9,
            }}
            eventHandlers={{ click: () => { if (!picking) onSelect(feature); } }}
          >
            <Tooltip direction="top" offset={[0, -6]}>{labelFor(feature)}</Tooltip>
          </CircleMarker>
        );
      })}
      <CircleMarker
        center={[mandal.headquarters.latitude, mandal.headquarters.longitude]}
        radius={9}
        pathOptions={{ color: "#065f46", weight: 3, fillColor: "#fde047", fillOpacity: 1 }}
        interactive
      >
        <Tooltip direction="top" offset={[0, -8]}>{hqLabel}</Tooltip>
      </CircleMarker>
      {myLocation && (
        <CircleMarker
          center={[myLocation.latitude, myLocation.longitude]}
          radius={9}
          pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#0ea5e9", fillOpacity: 1 }}
        >
          <Tooltip permanent direction="top" offset={[0, -8]}>{youLabel}</Tooltip>
        </CircleMarker>
      )}
      {pickedPoint && (
        <CircleMarker
          center={[pickedPoint.latitude, pickedPoint.longitude]}
          radius={10}
          pathOptions={{ color: "#111827", weight: 3, fillColor: "#f472b6", fillOpacity: 1, dashArray: "3 3" }}
        />
      )}
    </MapContainer>
  );
}
