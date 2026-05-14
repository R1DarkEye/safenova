function toRad(degrees) { return degrees * Math.PI / 180; }
function toDeg(radians) { return radians * 180 / Math.PI; }

function getDistance(p1, p2) {
  const R = 6371;
  const dLat = toRad(p2.lat - p1.lat);
  const dLon = toRad(p2.lng - p1.lng);
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(toRad(p1.lat)) * Math.cos(toRad(p2.lat)) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function getBearing(p1, p2) {
  const startLat = toRad(p1.lat);
  const startLng = toRad(p1.lng);
  const endLat = toRad(p2.lat);
  const endLng = toRad(p2.lng);
  
  const y = Math.sin(endLng - startLng) * Math.cos(endLat);
  const x = Math.cos(startLat) * Math.sin(endLat) -
            Math.sin(startLat) * Math.cos(endLat) * Math.cos(endLng - startLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function getDestination(start, distanceKm, bearingDeg) {
  const R = 6371;
  const lat1 = toRad(start.lat);
  const lon1 = toRad(start.lng);
  const brng = toRad(bearingDeg);
  
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(distanceKm/R) +
                       Math.cos(lat1) * Math.sin(distanceKm/R) * Math.cos(brng));
  const lon2 = lon1 + Math.atan2(Math.sin(brng) * Math.sin(distanceKm/R) * Math.cos(lat1),
                               Math.cos(distanceKm/R) - Math.sin(lat1) * Math.sin(lat2));
  return { lat: toDeg(lat2), lng: toDeg(lon2) };
}

async function fetchOsrmRoute(p1, p2, wp = null, alternatives = false) {
  const coords = wp 
    ? `${p1.lng},${p1.lat};${wp.lng},${wp.lat};${p2.lng},${p2.lat}`
    : `${p1.lng},${p1.lat};${p2.lng},${p2.lat}`;
    
  const params = new URLSearchParams({
    overview: "full",
    geometries: "geojson",
    alternatives: alternatives === true ? "3" : (alternatives ? alternatives.toString() : "false"),
    steps: "true",
  });

  const url = `https://router.project-osrm.org/route/v1/driving/${coords}?${params.toString()}`;
  const res = await fetch(url);
  const data = await res.json();
  return data.routes || [];
}

export async function getRoute(start, end, options = {}) {
  const routes = [];
  const initialRoutes = await fetchOsrmRoute(start, end, null, options.alternatives);
  routes.push(...initialRoutes);

  if (options.alternatives && routes.length < 3) {
    const dist = getDistance(start, end);
    const bearing = getBearing(start, end);
    const mid = getDestination(start, dist/2, bearing);
    
    // Calculate offset distances. For very short trips, offset more so routes don't overlap immediately
    const offsetDist = Math.max(dist * 0.4, 0.4); 
    
    const wp1 = getDestination(mid, offsetDist, (bearing + 90) % 360);
    const wp2 = getDestination(mid, offsetDist, (bearing - 90 + 360) % 360);
    
    const r1 = await fetchOsrmRoute(start, end, wp1, false);
    if (r1.length > 0) routes.push(r1[0]);
    
    if (routes.length < 3) {
      const r2 = await fetchOsrmRoute(start, end, wp2, false);
      if (r2.length > 0) routes.push(r2[0]);
    }
  }

  return routes;
}
