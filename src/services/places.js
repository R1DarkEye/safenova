export async function getNearbyPlaces(s, w, n, e) {
  // If called with only 2 args (lat, lng), convert to a small bounding box
  if (n === undefined || e === undefined) {
    const lat = s;
    const lng = w;
    s = lat - 0.03; n = lat + 0.03;
    w = lng - 0.03; e = lng + 0.03;
  }

  const bbox = `${s},${w},${n},${e}`;
  
  const query = `
[out:json][timeout:25];
(
  node["amenity"~"police|hospital|clinic|doctors|pharmacy"](${bbox});
  way["amenity"~"police|hospital|clinic|doctors|pharmacy"](${bbox});
  relation["amenity"~"police|hospital|clinic|doctors|pharmacy"](${bbox});
  node["healthcare"~"hospital|clinic|doctors"](${bbox});
  way["healthcare"~"hospital|clinic|doctors"](${bbox});
  relation["healthcare"~"hospital|clinic|doctors"](${bbox});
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
