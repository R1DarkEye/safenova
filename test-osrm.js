const start = { lat: 22.72357, lng: 75.85977 };
const end = { lat: 22.71997, lng: 75.86286 };

async function test() {
  const url = `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson&alternatives=3&steps=true`;
  console.log("Fetching:", url);
  const res = await fetch(url);
  const data = await res.json();
  console.log("Routes returned:", data.routes?.length || 0);
  if (data.routes) {
    data.routes.forEach((r, i) => console.log(`Route ${i + 1}: ${r.distance}m`));
  }
}

test();
