export async function getNearbyPlaces(lat, lng) {
  const query = `
[out:json];
(
  node["amenity"~"police|hospital|clinic"](around:3000,${lat},${lng});
  way["amenity"~"police|hospital|clinic"](around:3000,${lat},${lng});
  relation["amenity"~"police|hospital|clinic"](around:3000,${lat},${lng});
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
