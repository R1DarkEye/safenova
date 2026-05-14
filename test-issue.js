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

async function test() {
  const start = { lat: 22.74674, lng: 75.84935 };
  const end = { lat: 22.74890, lng: 75.85746 };
  
  console.log("Direct distance:", getDistance(start, end), "km");
  
  const initialRoutes = await fetchOsrmRoute(start, end, null, true);
  console.log("Initial routes:", initialRoutes.map(r => r.distance));
  
  const dist = getDistance(start, end);
  const bearing = getBearing(start, end);
  const mid = getDestination(start, dist/2, bearing);
  const offsetDist = Math.max(dist * 0.4, 0.4); 
  
  console.log("Offset dist:", offsetDist);
  
  const wp1 = getDestination(mid, offsetDist, (bearing + 90) % 360);
  const wp2 = getDestination(mid, offsetDist, (bearing - 90 + 360) % 360);
  
  console.log("WP1 dist from start:", getDistance(start, wp1), "WP1 dist to end:", getDistance(wp1, end));
  console.log("WP2 dist from start:", getDistance(start, wp2), "WP2 dist to end:", getDistance(wp2, end));
  
  const r1 = await fetchOsrmRoute(start, end, wp1, false);
  const r2 = await fetchOsrmRoute(start, end, wp2, false);
  
  console.log("R1 route distance:", r1[0]?.distance);
  console.log("R2 route distance:", r2[0]?.distance);
}
test();
