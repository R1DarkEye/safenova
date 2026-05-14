const start = { lat: 22.72357, lng: 75.85977 };
const end = { lat: 22.71997, lng: 75.86286 };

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

async function fetchRoute(p1, p2, p3 = null) {
  const coords = p3 
    ? `${p1.lng},${p1.lat};${p2.lng},${p2.lat};${p3.lng},${p3.lat}`
    : `${p1.lng},${p1.lat};${p2.lng},${p2.lat}`;
  const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson&steps=true`;
  const res = await fetch(url);
  const data = await res.json();
  return data.routes ? data.routes[0] : null;
}

async function test() {
  const routes = [];
  
  // Try default alternatives first
  const url = `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson&alternatives=3&steps=true`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.routes) routes.push(...data.routes);
  
  console.log("Initial routes:", routes.length);
  
  if (routes.length < 3) {
    const dist = getDistance(start, end);
    const bearing = getBearing(start, end);
    const mid = getDestination(start, dist/2, bearing);
    
    // Calculate offset distances. For very short trips, offset more so routes don't overlap immediately
    const offsetDist = Math.max(dist * 0.4, 0.4); 
    
    const wp1 = getDestination(mid, offsetDist, (bearing + 90) % 360);
    const wp2 = getDestination(mid, offsetDist, (bearing - 90 + 360) % 360);
    
    const r1 = await fetchRoute(start, wp1, end);
    if (r1) routes.push(r1);
    
    if (routes.length < 3) {
      const r2 = await fetchRoute(start, wp2, end);
      if (r2) routes.push(r2);
    }
  }
  
  console.log("Total routes:", routes.length);
  routes.forEach((r, i) => console.log(`Route ${i + 1}: ${r.distance}m`));
}

test();
