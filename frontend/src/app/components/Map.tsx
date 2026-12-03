import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const CENTER: [number, number] = [
  parseFloat(process.env.NEXT_PUBLIC_CAMPUS_LAT || '33.6844'),
  parseFloat(process.env.NEXT_PUBLIC_CAMPUS_LNG || '73.0479'),
];
const RADIUS = parseFloat(process.env.NEXT_PUBLIC_CAMPUS_RADIUS || '500');

export default function CampusMap({ students }: { students: any[] }) {
  return (
    <MapContainer center={CENTER} zoom={16} className="rounded-lg">
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
      <Circle center={CENTER} radius={RADIUS} pathOptions={{ color: 'blue', fillOpacity: 0.1 }} />
      {students.filter(s => s.lat && s.lng).map(s => (
        <Marker key={s.id} position={[s.lat, s.lng]}>
          <Popup><strong>{s.name}</strong><br />{s.rollNumber} - {s.department}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
