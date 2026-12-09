export function distanceKm(a, b) {
  const rad = (d) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function shelterStats(shelter, passes) {
  const mine = passes.filter((p) => p.shelter_id === shelter.id);
  const sum = (status) =>
    mine.filter((p) => p.status === status).reduce((n, p) => n + p.party_size, 0);
  const occupied = sum('checked_in');
  const reserved = sum('reserved');
  const pct = (occupied + reserved) / shelter.capacity;
  return {
    occupied,
    reserved,
    free: shelter.capacity - occupied - reserved,
    pct,
    level: pct >= 0.9 ? 'red' : pct >= 0.7 ? 'amber' : 'green',
  };
}

// location, partySize and needs come from the citizen's input
export function recommendShelter({ location, partySize, needs = [] }, shelters, passes) {
  return (
    shelters
      .map((shelter) => ({
        shelter,
        stats: shelterStats(shelter, passes),
        km: distanceKm(location, shelter),
      }))
      .filter(
        (x) =>
          x.stats.level !== 'red' &&
          x.stats.free >= partySize &&
          needs.every((n) => x.shelter.facilities.includes(n))
      )
      .sort((a, b) => a.km - b.km)[0] ?? null
  );
}