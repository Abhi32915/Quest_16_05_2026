import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

export default function ExploreMap({ places }) {
  return (
    <MapContainer
      center={[20, 0]} // world center
      zoom={2}
      style={{ height: "250px", width: "100%", borderRadius: "15px", marginBottom: "20px" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {places.map((p) => (
        p.lat && p.lng && (
          <Marker key={p.id} position={[p.lat, p.lng]}>
            <Popup>
              <strong>{p.name}</strong><br />
              {p.country}
            </Popup>
          </Marker>
        )
      ))}
    </MapContainer>
  );
}