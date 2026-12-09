import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { getShelters, getPasses, subscribe } from './shelterStore';
import { shelterStats } from './shelterLogic';

const COLORS = { green: '#2e9e4f', amber: '#e0a100', red: '#d33' };

export default function ShelterMap() {
  const [shelters, setShelters] = useState([]);
  const [passes, setPasses] = useState([]);

  useEffect(() => {
    getShelters().then(setShelters);
    getPasses().then(setPasses);
    return subscribe(setPasses);
  }, []);

  if (!shelters.length) return null;

  return (
    <MapContainer center={[shelters[0].lat, shelters[0].lng]} zoom={13} style={{ height: 500 }}>
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
      {shelters.map((s) => {
        const st = shelterStats(s, passes);
        return (
          <CircleMarker key={s.id} center={[s.lat, s.lng]} radius={14}
            pathOptions={{ color: COLORS[st.level], fillOpacity: 0.7 }}>
            <Popup>{s.name}: {st.occupied + st.reserved}/{s.capacity}</Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}