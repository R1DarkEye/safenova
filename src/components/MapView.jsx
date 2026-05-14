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

function summarizePlaces(data) {
  const elements = Array.isArray(data?.elements) ? data.elements : [];
  
  const police = elements
    .filter(e => e.tags?.amenity === "police")
    .map(e => ({
      name: e.tags.name || "Police Station",
      lat: e.lat || e.center?.lat || 0,
      lng: e.lon || e.center?.lon || 0,
      distance: e.distance || 0
    }));

  const hospitals = elements
    .filter(e => e.tags?.amenity === "hospital")
    .map(e => ({
      name: e.tags.name || "Hospital",
      lat: e.lat || e.center?.lat || 0,
      lng: e.lon || e.center?.lon || 0,
      distance: e.distance || 0
    }));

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
  isDarkMode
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

        let placesSummary = { police: 0, hospital: 0 };

        try {
          const placesData = await getNearbyPlaces(start.lat, start.lng);
          placesSummary = summarizePlaces(placesData);
        } catch (error) {
          console.log("Places lookup error", error);
        }

        if (onPlacesUpdate) {
          onPlacesUpdate(placesSummary);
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
      }
    };

    runRouting();

    return () => {
      isActive = false;
    };
  }, [
    requestId,
    startQuery,
    endQuery,
    onSafetyUpdate,
    onPlacesUpdate,
    onRoutesUpdate,
  ]);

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
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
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
          pathOptions={{ color: ROUTE_COLORS.risky, weight: 5, opacity: 0.7 }}
        />
      )}

      {routeLines.balanced.length > 0 && (
        <Polyline
          positions={routeLines.balanced}
          pathOptions={{ color: ROUTE_COLORS.balanced, weight: 6, opacity: 0.8 }}
        />
      )}

      {routeLines.shortest.length > 0 && (
        <Polyline
          positions={routeLines.shortest}
          pathOptions={{ color: ROUTE_COLORS.shortest, weight: 6, opacity: 0.9 }}
        />
      )}

      {routeLines.safest.length > 0 && (
        <Polyline
          positions={routeLines.safest}
          pathOptions={{ color: ROUTE_COLORS.safest, weight: 7 }}
        />
      )}
    </MapContainer>
  );
}
