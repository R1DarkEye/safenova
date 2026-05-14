export async function getNearbyPlaces(lat, lng) {
  const query = `
[out:json];
(
  node["amenity"="police"](around:3000,${lat},${lng});
  node["amenity"="hospital"](around:3000,${lat},${lng});
);
out;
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
