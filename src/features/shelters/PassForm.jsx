import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { getShelters, getPasses, createPass } from './shelterStore';
import { recommendShelter, distanceKm } from './shelterLogic';

const NEEDS = ['medical', 'pets', 'wheelchair'];

export default function PassForm({ incidentId = null, initialLocation = null }) {
  const [location, setLocation] = useState(initialLocation);
  const [partySize, setPartySize] = useState(1);
  const [needs, setNeeds] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const useMyLocation = () =>
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setError('Could not get your location. Enter coordinates instead.')
    );

  const setCoord = (key, value) =>
    setLocation((cur) => ({ ...(cur ?? { lat: 0, lng: 0 }), [key]: parseFloat(value) || 0 }));

  const toggleNeed = (n) =>
    setNeeds((cur) => (cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n]));

  async function submit(e) {
    e.preventDefault();
    setError('');
    setResult(null);
    if (!location) return setError('Set your location first.');

    const [shelters, passes] = await Promise.all([getShelters(), getPasses()]);
    const pick = recommendShelter({ location, partySize, needs }, shelters, passes);
    if (!pick) return setError('No shelter has room for your party right now.');

    const pass = await createPass({
      shelter_id: pick.shelter.id,
      party_size: partySize,
      incident_id: incidentId,
    });
    const nearest = [...shelters].sort(
      (a, b) => distanceKm(location, a) - distanceKm(location, b)
    )[0];
    setResult({ pass, shelter: pick.shelter, km: pick.km, redirected: nearest.id !== pick.shelter.id });
  }

  return (
    <div className="max-w-md mx-auto p-4 space-y-4">
      <form onSubmit={submit} className="space-y-3">
        <div className="space-y-1">
          <button type="button" onClick={useMyLocation} className="px-3 py-1 border rounded">
            Use my location
          </button>
          <div className="flex gap-2">
            <input type="number" step="any" placeholder="Latitude" className="border p-1 w-1/2"
              value={location?.lat ?? ''} onChange={(e) => setCoord('lat', e.target.value)} />
            <input type="number" step="any" placeholder="Longitude" className="border p-1 w-1/2"
              value={location?.lng ?? ''} onChange={(e) => setCoord('lng', e.target.value)} />
          </div>
        </div>

        <label className="block">
          Party size
          <input type="number" min="1" className="border p-1 ml-2 w-20" value={partySize}
            onChange={(e) => setPartySize(Math.max(1, Number(e.target.value) || 1))} />
        </label>

        <div className="flex gap-4">
          {NEEDS.map((n) => (
            <label key={n}>
              <input type="checkbox" checked={needs.includes(n)} onChange={() => toggleNeed(n)} /> {n}
            </label>
          ))}
        </div>

        <button className="px-4 py-2 bg-blue-600 text-white rounded">Find shelter</button>
      </form>

      {error && <p className="text-red-600">{error}</p>}

      {result && (
        <div className="border rounded p-4 text-center space-y-2">
          <h2 className="font-bold">{result.shelter.name}</h2>
          <p>{result.km.toFixed(1)} km away. Spots reserved for {result.pass.party_size}.</p>
          {result.redirected && (
            <p className="text-amber-600">
              The nearest shelter is full or doesn't meet your needs, so you were sent here.
            </p>
          )}
          <div className="flex justify-center">
            <p className="text-xs break-all">{result.pass.id}</p>
            <QRCodeSVG value={result.pass.id} size={200} />
          </div>
          <p className="text-xs text-gray-500">Show this QR code at the gate.</p>
        </div>
      )}
    </div>
  );
}