import { useState } from 'react';
import ShelterMap from './ShelterMap';
import PassForm from './PassForm';

export default function ShelterModule() {
  const [tab, setTab] = useState('map');
  const tabClass = (t) => `px-3 py-1 rounded ${tab === t ? 'bg-blue-600 text-white' : 'border'}`;

  return (
    <div>
      <div className="flex gap-2 p-3">
        <button className={tabClass('map')} onClick={() => setTab('map')}>Map</button>
        <button className={tabClass('pass')} onClick={() => setTab('pass')}>Get a pass</button>
      </div>
      {tab === 'map' && <ShelterMap />}
      {tab === 'pass' && <PassForm />}
    </div>
  );
}