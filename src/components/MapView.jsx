import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  useMap,
  useMapEvents,
  Tooltip
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { geocodePlace } from "../services/geocode";
import { getRoute } from "../services/routing";
import { getNearbyPlaces } from "../services/places";
import { Locate } from "lucide-react";

function LocateControl({ onLocate }) {
  const map = useMap();
  const [isLocating, setIsLocating] = useState(false);

  const handleLocate = () => {
    setIsLocating(true);

    const fallbackToIP = async () => {
      try {
        const res = await fetch("https://ipapi.co/json/");
        const data = await res.json();
        if (data.latitude && data.longitude) {
          const coords = { lat: data.latitude, lng: data.longitude };
          map.flyTo([coords.lat, coords.lng], 15);
          if (onLocate) onLocate(coords);
        } else {
          alert("Location could not be determined.");
        }
      } catch (err) {
        alert("Location blocked. Please use HTTPS or check permissions.");
      } finally {
        setIsLocating(false);
      }
    };

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          map.flyTo([coords.lat, coords.lng], 16);
          if (onLocate) onLocate(coords);
          setIsLocating(false);
        },
        () => {
          // Native failed (e.g. HTTP on local network mobile test)
          fallbackToIP();
        },
        { timeout: 5000, enableHighAccuracy: true }
      );
    } else {
      fallbackToIP();
    }
  };

  return (
    <div className="leaflet-bottom leaflet-right">
      <div className="leaflet-control leaflet-bar mb-6 mr-4 border-none !shadow-xl">
        <button 
          onClick={(e) => {
            e.preventDefault();
            handleLocate();
          }}
          className={`flex items-center justify-center h-12 w-12 bg-white dark:bg-slate-800 rounded-2xl hover:bg-gray-50 dark:hover:bg-slate-700 transition-all border border-gray-100 dark:border-slate-700 ${isLocating ? 'animate-pulse text-violet-500' : 'text-gray-700 dark:text-gray-300'}`}
          title="Find my location"
        >
          <Locate size={24} className={isLocating ? 'animate-spin-slow' : ''} />
        </button>
      </div>
    </div>
  );
}

const startIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const endIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const DEFAULT_POSITION = [22.7196, 75.8577];
const DEFAULT_ROUTE = [
  [22.7196, 75.8577],
  [22.721, 75.86],
  [22.724, 75.867],
  [22.729, 75.875],
];
const ROUTE_COLORS = {
  safest: "#22c55e",
  shortest: "#3b82f6",
  balanced: "#f97316",
  risky: "#ef4444",
};
const ROUTE_LABELS = {
  safest: "Safest",
  shortest: "Shortest",
  balanced: "Balanced",
  risky: "Risky",
};

function MapUpdater({ center, updateId }) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [updateId]);

  return null;
}

function MapClickHandler({ pickMode, onPickLocation }) {
  useMapEvents({
    click(event) {
      if (!pickMode || !onPickLocation) {
        return;
      }

      onPickLocation({
        mode: pickMode,
        lat: event.latlng.lat,
        lng: event.latlng.lng,
      });
    },
  });

  return null;
}

function summarizePlaces(data, refLat, refLng) {
  const elements = Array.isArray(data?.elements) ? data.elements : [];
  
  // Use a Map to filter by unique OSM ID to avoid duplicates from multiple tag matches
  const uniqueElements = new Map();
  elements.forEach(e => {
    if (e.id) uniqueElements.set(e.id, e);
  });
  const uniqueList = Array.from(uniqueElements.values());

  const getDist = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // meters
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const police = uniqueList
    .filter(e => e.tags?.amenity === "police")
    .map(e => {
      const lat = e.lat || e.center?.lat || 0;
      const lng = e.lon || e.center?.lon || 0;
      return {
        name: e.tags.name || "Police Station",
        lat,
        lng,
        distance: getDist(refLat, refLng, lat, lng)
      };
    });

  const hospitals = uniqueList
    .filter(e => 
      ["hospital", "clinic", "doctors", "pharmacy"].includes(e.tags?.amenity) ||
      ["hospital", "clinic", "doctors"].includes(e.tags?.healthcare)
    )
    .map(e => {
      const lat = e.lat || e.center?.lat || 0;
      const lng = e.lon || e.center?.lon || 0;
      return {
        name: e.tags.name || e.tags.amenity?.charAt(0).toUpperCase() + e.tags.amenity?.slice(1) || "Medical Facility",
        lat,
        lng,
        distance: getDist(refLat, refLng, lat, lng)
      };
    });

  return { police, hospitals };
}

function getRouteMetrics(route) {
  const distanceKm = route?.distance ? route.distance / 1000 : 0;
  const durationMin = route?.duration ? route.duration / 60 : 0;
  const stepCount = Array.isArray(route?.legs)
    ? route.legs.reduce(
        (total, leg) => total + (leg.steps ? leg.steps.length : 0),
        0
      )
    : 0;
  const turnDensity = distanceKm > 0 ? stepCount / distanceKm : 0;

  return { distanceKm, durationMin, stepCount, turnDensity };
}

function getRouteKey(route) {
  if (!route?.geometry?.coordinates?.length) {
    return `${route?.distance ?? 0}-${route?.duration ?? 0}`;
  }

  const coords = route.geometry.coordinates;
  const first = coords[0];
  const last = coords[coords.length - 1];

  return [
    coords.length,
    route.distance?.toFixed(1) ?? 0,
    route.duration?.toFixed(1) ?? 0,
    first[0].toFixed(5),
    first[1].toFixed(5),
    last[0].toFixed(5),
    last[1].toFixed(5),
  ].join("-");
}

function getRouteCondition(metrics) {
  if (metrics.turnDensity > 22) {
    return "Many turns";
  }
  if (metrics.durationMin > 40) {
    return "Long travel";
  }
  if (metrics.distanceKm > 12) {
    return "Extended route";
  }
  if (metrics.turnDensity < 10) {
    return "Smooth flow";
  }
  if (metrics.distanceKm < 4) {
    return "Direct roads";
  }

  return "Balanced roads";
}

function calculateSafetyScore(route, placesSummary, metrics, ranges) {
  const routeMetrics = metrics ?? getRouteMetrics(route);
  let score = 5;
  const policeNearby = placesSummary?.police?.length ?? 0;
  const hospitalNearby = placesSummary?.hospitals?.length ?? 0;

  score += Math.min(2, policeNearby * 0.25);
  score += Math.min(1.5, hospitalNearby * 0.2);

  if (ranges) {
    const distanceSpan = ranges.maxDistance - ranges.minDistance || 1;
    const durationSpan = ranges.maxDuration - ranges.minDuration || 1;
    const distanceScore =
      1 - (routeMetrics.distanceKm - ranges.minDistance) / distanceSpan;
    const durationScore =
      1 - (routeMetrics.durationMin - ranges.minDuration) / durationSpan;

    score += distanceScore * 1.2;
    score += durationScore * 1.0;
  } else {
    if (routeMetrics.distanceKm < 4) score += 1.1;
    if (routeMetrics.distanceKm > 12) score -= 0.8;
    if (routeMetrics.durationMin > 35) score -= 0.7;
  }

  if (routeMetrics.turnDensity > 20) score -= 0.6;
  if (routeMetrics.turnDensity < 10) score += 0.4;
  if (routeMetrics.stepCount > 120) score -= 0.4;

  return Math.min(10, Math.max(1, score));
}

function buildRouteSummary(key, item) {
  if (!item?.route || !item.metrics) {
    return null;
  }

  return {
    key,
    label: ROUTE_LABELS[key],
    color: ROUTE_COLORS[key],
    score: item.score,
    distanceKm: item.metrics.distanceKm,
    durationMin: item.metrics.durationMin,
    condition: getRouteCondition(item.metrics),
  };
}

function toLatLng(coordinates) {
  return coordinates.map(([lng, lat]) => [lat, lng]);
}

export default function MapView({
  startQuery,
  endQuery,
  requestId,
  pickMode,
  onPickLocation,
  startCoords,
  endCoords,
  onSafetyUpdate,
  onPlacesUpdate,
  onRoutesUpdate,
  isDarkMode,
  selectedRouteKey,
  onSelectRoute,
  onRoutingStateChange,
}) {
  const [position, setPosition] = useState(DEFAULT_POSITION);
  const [routeLines, setRouteLines] = useState({
    shortest: DEFAULT_ROUTE,
    balanced: [],
    safest: [],
    risky: [],
  });
  const [startMarker, setStartMarker] = useState(null);
  const [endMarker, setEndMarker] = useState(null);

  useEffect(() => {
    if (startCoords) {
      setStartMarker([startCoords.lat, startCoords.lng]);
      setPosition([startCoords.lat, startCoords.lng]);
    }
  }, [startCoords]);

  useEffect(() => {
    if (endCoords) {
      setEndMarker([endCoords.lat, endCoords.lng]);
    }
  }, [endCoords]);

  useEffect(() => {
    const trimmedStart = startQuery.trim();
    const trimmedEnd = endQuery.trim();

    if (!requestId || (!trimmedEnd && !endCoords)) {
      return;
    }

    let isActive = true;

    const runRouting = async () => {
      try {
        if (onRoutingStateChange) onRoutingStateChange(true);
        const startPromise = startCoords
          ? Promise.resolve({
              lat: startCoords.lat,
              lon: startCoords.lng,
            })
          : trimmedStart
            ? geocodePlace(trimmedStart)
            : Promise.resolve({
                lat: position[0],
                lon: position[1],
              });

        const endPromise = endCoords
          ? Promise.resolve({ lat: endCoords.lat, lon: endCoords.lng })
          : geocodePlace(trimmedEnd);

        const [startPlace, endPlace] = await Promise.all([
          startPromise,
          endPromise,
        ]);

        if (!isActive || !startPlace || !endPlace) {
          return;
        }

        const start = {
          lat: parseFloat(startPlace.lat),
          lng: parseFloat(startPlace.lon),
        };
        const end = {
          lat: parseFloat(endPlace.lat),
          lng: parseFloat(endPlace.lon),
        };

        setPosition([start.lat, start.lng]);
        setStartMarker([start.lat, start.lng]);
        setEndMarker([end.lat, end.lng]);

        const routes = await getRoute(start, end, {
          alternatives: true,
        });

        if (!isActive || routes.length === 0) {
          return;
        }

        const uniqueRoutes = [];
        const seenKeys = new Set();

        routes.forEach((route) => {
          const key = getRouteKey(route);
          if (!seenKeys.has(key)) {
            seenKeys.add(key);
            uniqueRoutes.push(route);
          }
        });

        let placesSummary = { police: [], hospitals: [] };

        try {
          let minLat = 90, maxLat = -90, minLng = 180, maxLng = -180;
          uniqueRoutes.forEach(r => {
            if (r.geometry && r.geometry.coordinates) {
              r.geometry.coordinates.forEach(([lng, lat]) => {
                minLat = Math.min(minLat, lat);
                maxLat = Math.max(maxLat, lat);
                minLng = Math.min(minLng, lng);
                maxLng = Math.max(maxLng, lng);
              });
            }
          });

          // Add a ~2km buffer around the route
          minLat -= 0.02; maxLat += 0.02;
          minLng -= 0.02; maxLng += 0.02;

          const placesData = await getNearbyPlaces(minLat, minLng, maxLat, maxLng);
          placesSummary = summarizePlaces(placesData, start.lat, start.lng);
        } catch (error) {
          console.log("Places lookup error", error);
        }

        if (onPlacesUpdate) {
          onPlacesUpdate(placesSummary);
        }

        const metricsList = uniqueRoutes.map((route) =>
          getRouteMetrics(route)
        );
        const ranges = {
          minDistance: Math.min(
            ...metricsList.map((metric) => metric.distanceKm)
          ),
          maxDistance: Math.max(
            ...metricsList.map((metric) => metric.distanceKm)
          ),
          minDuration: Math.min(
            ...metricsList.map((metric) => metric.durationMin)
          ),
          maxDuration: Math.max(
            ...metricsList.map((metric) => metric.durationMin)
          ),
        };

        const scoredRoutes = uniqueRoutes.map((route, index) => {
          const metrics = metricsList[index];
          return {
            route,
            metrics,
            score: calculateSafetyScore(
              route,
              placesSummary,
              metrics,
              ranges
            ),
          };
        });

        const sortedByDistance = [...scoredRoutes].sort(
          (a, b) => {
            const distDiff = a.route.distance - b.route.distance;
            // If the distances are virtually identical (within 150 meters),
            // sort by duration instead to avoid picking a significantly slower route as 'shortest'.
            if (Math.abs(distDiff) < 150) {
              return a.route.duration - b.route.duration;
            }
            return distDiff;
          }
        );
        const shortest = sortedByDistance[0];
        const balanced =
          sortedByDistance[Math.floor(sortedByDistance.length / 2)];
        const risky = scoredRoutes.reduce(
          (worst, current) =>
            current.score < worst.score ? current : worst,
          scoredRoutes[0]
        );
        const safest = scoredRoutes.reduce(
          (best, current) =>
            current.score > best.score ? current : best,
          scoredRoutes[0]
        );

        const routeAssignments = [
          { key: "safest", data: safest },
          { key: "shortest", data: shortest },
          { key: "balanced", data: balanced },
          { key: "risky", data: risky },
        ];

        const uniqueAssignments = [];
        const usedAssignments = new Set();

        routeAssignments.forEach(({ key, data }) => {
          if (!data) {
            return;
          }

          const assignmentKey = getRouteKey(data.route);
          if (usedAssignments.has(assignmentKey)) {
            return;
          }

          usedAssignments.add(assignmentKey);
          uniqueAssignments.push({ key, data });
        });

        const nextRouteLines = {
          shortest: [],
          balanced: [],
          safest: [],
          risky: [],
        };

        uniqueAssignments.forEach(({ key, data }) => {
          nextRouteLines[key] = toLatLng(
            data.route.geometry.coordinates
          );
        });

        setRouteLines(nextRouteLines);

        const routeSummaries = uniqueAssignments
          .map(({ key, data }) => buildRouteSummary(key, data))
          .filter(Boolean);

        if (onRoutesUpdate) {
          onRoutesUpdate(routeSummaries);
        }

        if (onSafetyUpdate) {
          onSafetyUpdate(safest.score);
        }
      } catch (error) {
        console.log("Routing error", error);
      } finally {
        if (onRoutingStateChange) onRoutingStateChange(false);
      }
    };

    runRouting();

    return () => {
      isActive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestId]);

  return (
    <MapContainer
      center={position}
      zoom={14}
      className="h-full w-full"
    >
      <MapUpdater center={position} updateId={requestId} />
      <MapClickHandler
        pickMode={pickMode}
        onPickLocation={onPickLocation}
      />
      <LocateControl onLocate={(coords) => onPickLocation({ mode: 'start', ...coords })} />
      <TileLayer
        attribution='&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url={`https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=${import.meta.env.VITE_MAPTILER_KEY}`}
      />

      <Marker
        position={startMarker || position}
        icon={startIcon}
      >
        <Tooltip>Start Point</Tooltip>
      </Marker>

      {endMarker && (
        <Marker position={endMarker} icon={endIcon}>
          <Tooltip>Destination</Tooltip>
        </Marker>
      )}

      {routeLines.risky.length > 0 && (
        <Polyline
          positions={routeLines.risky}
          eventHandlers={{ click: () => onSelectRoute('risky') }}
          pathOptions={{ 
            color: ROUTE_COLORS.risky, 
            weight: selectedRouteKey === 'risky' ? 6 : 3, 
            opacity: selectedRouteKey === 'risky' ? 1 : 0.3,
            dashArray: selectedRouteKey === 'risky' ? '0' : '5, 10'
          }}
        />
      )}

      {routeLines.balanced.length > 0 && (
        <Polyline
          positions={routeLines.balanced}
          eventHandlers={{ click: () => onSelectRoute('balanced') }}
          pathOptions={{ 
            color: ROUTE_COLORS.balanced, 
            weight: selectedRouteKey === 'balanced' ? 6 : 4, 
            opacity: selectedRouteKey === 'balanced' ? 1 : 0.3 
          }}
        />
      )}

      {routeLines.shortest.length > 0 && (
        <Polyline
          positions={routeLines.shortest}
          eventHandlers={{ click: () => onSelectRoute('shortest') }}
          pathOptions={{ 
            color: ROUTE_COLORS.shortest, 
            weight: selectedRouteKey === 'shortest' ? 6 : 4, 
            opacity: selectedRouteKey === 'shortest' ? 1 : 0.3 
          }}
        />
      )}

      {routeLines.safest.length > 0 && (
        <Polyline
          positions={routeLines.safest}
          eventHandlers={{ click: () => onSelectRoute('safest') }}
          pathOptions={{ 
            color: ROUTE_COLORS.safest, 
            weight: selectedRouteKey === 'safest' ? 6 : 4,
            opacity: selectedRouteKey === 'safest' ? 1 : 0.4
          }}
        />
      )}
    </MapContainer>
  );
}
