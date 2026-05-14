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

export async function reverseGeocode(lat, lng) {
  const key = import.meta.env.VITE_MAPTILER_KEY;
  if (key) {
    try {
      // MapTiler Geocoding API expects longitude,latitude
      const res = await fetch(`https://api.maptiler.com/geocoding/${lng},${lat}.json?key=${key}`);
      const data = await res.json();
      if (data && data.features && data.features.length > 0) {
        return data.features[0].place_name;
      }
    } catch (err) {
      console.warn("MapTiler reverse geocode failed, falling back to Nominatim", err);
    }
  }

  // Fallback to Nominatim
  const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
  const data = await res.json();
  return data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}
