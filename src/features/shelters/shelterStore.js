const KEY = 'shelter_passes';
const listeners = new Set();

const load = () => JSON.parse(localStorage.getItem(KEY) || '[]');
const save = (passes) => {
  localStorage.setItem(KEY, JSON.stringify(passes));
  listeners.forEach((fn) => fn(passes));
};

// placeholder shelters; replace coordinates with real local ones
const SEED_SHELTERS = [
  { id: 's1', name: 'Shelter A', lat: 18.5204, lng: 73.8567, capacity: 120, facilities: ['medical'], contact: '000-000' },
  { id: 's2', name: 'Shelter B', lat: 18.5314, lng: 73.8446, capacity: 80, facilities: ['pets', 'wheelchair'], contact: '000-001' },
];

export const getShelters = async () => SEED_SHELTERS;
export const getPasses = async () => load();

export async function createPass({ shelter_id, party_size, incident_id = null }) {
  const pass = {
    id: crypto.randomUUID(),
    shelter_id,
    party_size,
    incident_id,
    status: 'reserved',
    created_at: new Date().toISOString(),
  };
  save([...load(), pass]);
  return pass;
}

export async function setPassStatus(id, status) {
  save(load().map((p) => (p.id === id ? { ...p, status } : p)));
}

export function subscribe(fn) {
  listeners.add(fn);
  const onStorage = (e) => e.key === KEY && fn(load());
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
}