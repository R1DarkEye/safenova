export async function geocodePlace(place) {
  const query = encodeURIComponent(place);
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${query}`
  );

  const data = await res.json();

  return data[0];
}

export async function searchPlaces(query) {
  const encoded = encodeURIComponent(query);
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encoded}`
  );

  const data = await res.json();

  return Array.isArray(data) ? data : [];
}
