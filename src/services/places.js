export async function getNearbyPlaces(lat, lng) {
  const query = `
[out:json];
(
  node["amenity"~"police|hospital|clinic|doctors|pharmacy"](around:3000,${lat},${lng});
  way["amenity"~"police|hospital|clinic|doctors|pharmacy"](around:3000,${lat},${lng});
  relation["amenity"~"police|hospital|clinic|doctors|pharmacy"](around:3000,${lat},${lng});
  node["healthcare"~"hospital|clinic|doctors"](around:3000,${lat},${lng});
  way["healthcare"~"hospital|clinic|doctors"](around:3000,${lat},${lng});
  relation["healthcare"~"hospital|clinic|doctors"](around:3000,${lat},${lng});
);
out center;
`;

  const res = await fetch(
    "https://overpass-api.de/api/interpreter",
    {
      method: "POST",
      body: query,
    }
  );

  return await res.json();
}
