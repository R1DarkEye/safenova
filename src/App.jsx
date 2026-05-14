import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import MapView from "./components/MapView";
import RightPanel from "./components/RightPanel";
import EmergencyBar from "./components/EmergencyBar";
import MobileRouteSelector from "./components/MobileRouteSelector";
import { SafeRoutePage, NearbyPlacesPage, SettingsPage } from "./components/SubPages";
import { Menu } from "lucide-react";
import { reverseGeocode } from "./services/geocode";

export default function App() {
  const [currentView, setCurrentView] = useState("dashboard");
  const [startQuery, setStartQuery] = useState("");
  const [endQuery, setEndQuery] = useState("");
  const [requestId, setRequestId] = useState(0);
  const [safetyScore, setSafetyScore] = useState(null);
  const [placesSummary, setPlacesSummary] = useState(null);
  const [routeSummaries, setRouteSummaries] = useState([]);
  const [pickMode, setPickMode] = useState(null);
  const [startCoords, setStartCoords] = useState(null);
  const [endCoords, setEndCoords] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(false);
  const [selectedRouteKey, setSelectedRouteKey] = useState("safest");
  const [isRouting, setIsRouting] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem("safenova_darkmode") === "true";
  });

  useEffect(() => {
    localStorage.setItem("safenova_darkmode", isDarkMode);
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const handleStartChange = (value) => {
    setStartQuery(value);
    if (startCoords) {
      setStartCoords(null);
    }
  };

  const handleEndChange = (value) => {
    setEndQuery(value);
    if (endCoords) {
      setEndCoords(null);
    }
  };

  const handlePickLocation = async ({ mode, lat, lng }) => {
    // Show temporary coordinates while fetching
    const tempLabel = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    
    if (mode === "start") {
      setStartCoords({ lat, lng });
      setStartQuery(tempLabel);
    } else if (mode === "end") {
      setEndCoords({ lat, lng });
      setEndQuery(tempLabel);
    }
    
    setPickMode(null);

    // Fetch actual address name
    const addressName = await reverseGeocode(lat, lng);
    
    if (mode === "start") {
      setStartQuery(addressName);
    } else if (mode === "end") {
      setEndQuery(addressName);
    }
  };

  // Location Detection
  const [isAppLoading, setIsAppLoading] = useState(true);

  const detectLocation = async (isManual = false) => {
    // 1. Try Browser GPS
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setStartCoords(coords);
          setStartQuery("Locating...");
          setIsAppLoading(false);
          if (isManual) setRequestId(prev => prev + 1);
          
          // Get actual address
          const address = await reverseGeocode(coords.lat, coords.lng);
          setStartQuery(address);
        },
        async () => {
          // 2. Fallback to IP-based location
          try {
            const res = await fetch("https://ipapi.co/json/");
            const data = await res.json();
            if (data.latitude && data.longitude) {
              setStartCoords({ lat: data.latitude, lng: data.longitude });
              setStartQuery("Locating...");
              const address = await reverseGeocode(data.latitude, data.longitude);
              setStartQuery(address);
            }
          } catch (err) {
            console.log("IP Location failed", err);
          } finally {
            setIsAppLoading(false);
          }
        },
        { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
      );
    } else {
      setIsAppLoading(false);
    }
  };

  useEffect(() => {
    detectLocation();
  }, []);

  // Persistence: Emergency Contacts
  const [contacts, setContacts] = useState(() => {
    const saved = localStorage.getItem("safenova_contacts");
    return saved ? JSON.parse(saved) : [
      { name: "Police", number: "100" },
      { name: "Ambulance", number: "108" },
      { name: "Emergency", number: "1091" }
    ];
  });

  useEffect(() => {
    localStorage.setItem("safenova_contacts", JSON.stringify(contacts));
  }, [contacts]);

  // Persistence: Recent Trips
  const [recentTrips, setRecentTrips] = useState(() => {
    const saved = localStorage.getItem("safenova_trips");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("safenova_trips", JSON.stringify(recentTrips));
  }, [recentTrips]);

  useEffect(() => {
    if (routeSummaries.length > 0 && safetyScore !== null) {
      const safest = routeSummaries.find(r => r.key === 'safest') || routeSummaries[0];
      
      // Prevent duplicate saving for the same requestId
      const lastSavedId = localStorage.getItem("safenova_last_saved_id");
      if (lastSavedId === requestId.toString()) return;

      const newTrip = {
        from: startQuery || "Current Location",
        to: endQuery,
        date: new Date().toLocaleDateString(),
        id: Date.now(),
        metrics: {
          distance: safest.distanceKm.toFixed(1),
          duration: Math.round(safest.durationMin),
          score: safest.score.toFixed(1),
          lighting: Math.min(98, Math.max(60, Math.round(safest.score * 10))),
          police: placesSummary?.police?.length || 0,
          hospitals: placesSummary?.hospitals?.length || 0
        }
      };

      setRecentTrips(prev => {
        // Avoid adding the exact same search twice in a row
        if (prev.length > 0 && prev[0].to === newTrip.to && prev[0].from === newTrip.from) {
          return prev;
        }
        return [newTrip, ...prev].slice(0, 5);
      });
      localStorage.setItem("safenova_last_saved_id", requestId.toString());
    }
  }, [routeSummaries, safetyScore, requestId]);

  const handleSearch = () => {
    if (!endQuery.trim() && !endCoords) {
      return;
    }

    setRequestId((id) => id + 1);
  };

  const handleNavigateTo = (lat, lng, name) => {
    setEndCoords({ lat, lng });
    setEndQuery(name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`);
    setCurrentView("dashboard");
    setRequestId(prev => prev + 1); // Trigger new route search
  };

  // Determine main content based on view
  const renderMainContent = () => {
    switch(currentView) {
      case "safe-route":
        return <SafeRoutePage recentTrips={recentTrips} />;
      case "nearby":
        return <NearbyPlacesPage summary={placesSummary} onNavigate={handleNavigateTo} />;
      case "settings":
        return (
          <SettingsPage 
            contacts={contacts} 
            onContactsChange={setContacts} 
            isDarkMode={isDarkMode}
            onDarkModeChange={setIsDarkMode}
          />
        );
      default:
        return (
          <div className="flex-1 flex gap-4 overflow-hidden relative">
            <div className="flex-1 rounded-2xl md:rounded-3xl overflow-hidden shadow-lg bg-white relative">
              <MapView
                startQuery={startQuery}
                endQuery={endQuery}
                requestId={requestId}
                pickMode={pickMode}
                onPickLocation={handlePickLocation}
                startCoords={startCoords}
                endCoords={endCoords}
                onSafetyUpdate={setSafetyScore}
                onPlacesUpdate={setPlacesSummary}
                isDarkMode={isDarkMode}
                selectedRouteKey={selectedRouteKey}
                onSelectRoute={setSelectedRouteKey}
                onRoutingStateChange={setIsRouting}
                onRoutesUpdate={(routes) => {
                  setRouteSummaries(routes);
                  if (window.innerWidth < 1024 && routes.length > 0) {
                    setShowRightPanel(true);
                  }
                }}
              />
            </div>

            {/* Desktop Right Panel */}
            <div className="hidden lg:block h-full">
              <RightPanel
                safetyScore={routeSummaries.find(r => r.key === selectedRouteKey)?.score || safetyScore}
                placesSummary={placesSummary}
                routeSummaries={routeSummaries}
                selectedRouteKey={selectedRouteKey}
                onSelectRoute={setSelectedRouteKey}
                isRouting={isRouting}
              />
            </div>

            {/* Mobile Right Panel Bottom Sheet/Overlay */}
            {showRightPanel && (
              <div className="lg:hidden absolute inset-0 z-[1050] flex flex-col">
                <div 
                  className="flex-1 bg-black/20" 
                  onClick={() => setShowRightPanel(false)}
                />
                <div className="bg-white dark:bg-slate-900 rounded-t-3xl shadow-2xl max-h-[80%] overflow-hidden flex flex-col animate-in slide-in-from-bottom duration-300 border-t dark:border-slate-800">
                  <div className="h-1.5 w-12 bg-gray-300 rounded-full mx-auto my-3 shrink-0" />
                  <div className="overflow-y-auto px-4 pb-10">
                    <RightPanel
                      safetyScore={routeSummaries.find(r => r.key === selectedRouteKey)?.score || safetyScore}
                      placesSummary={placesSummary}
                      routeSummaries={routeSummaries}
                      selectedRouteKey={selectedRouteKey}
                      onSelectRoute={setSelectedRouteKey}
                      isRouting={isRouting}
                      isMobile
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        );
    }
  };

  if (isAppLoading) {
    return (
      <div className={`h-screen w-full flex flex-col items-center justify-center transition-colors duration-500 ${isDarkMode ? 'bg-[#0f0a19]' : 'bg-[#f7f4ff]'}`}>
        <div className="relative flex items-center justify-center animate-pulse">
          <div className="absolute inset-0 bg-violet-500 blur-[50px] opacity-20 dark:opacity-40 rounded-full h-32 w-32"></div>
          <div className="h-24 w-24 bg-gradient-to-tr from-violet-600 to-indigo-500 rounded-3xl shadow-2xl flex items-center justify-center relative z-10 animate-bounce">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
          </div>
        </div>
        <h1 className="text-3xl font-bold mt-8 text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-500 dark:from-violet-400 dark:to-indigo-300">SafeNova</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 tracking-widest uppercase mt-3 font-semibold">Initializing Guardian Protocol...</p>
      </div>
    );
  }

  return (
    <div className={`h-screen w-full ${isDarkMode ? 'dark' : ''} bg-[#f7f4ff] dark:bg-[#0f0a19] flex flex-col md:flex-row p-0 md:p-4 gap-0 md:gap-4 overflow-hidden transition-colors duration-300`}>
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[1100] md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <div className={`
        fixed inset-y-0 left-0 z-[1200] transform transition-transform duration-300 md:relative md:translate-x-0 md:z-auto
        ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <Sidebar 
          activeView={currentView} 
          onViewChange={(view) => {
            setCurrentView(view);
            setIsMobileMenuOpen(false); // Close menu on mobile after selection
          }} 
          onMobileClose={() => setIsMobileMenuOpen(false)} 
        />
      </div>

      <div className="flex-1 flex flex-col gap-0 md:gap-4 p-0 md:p-0 h-full overflow-hidden">
        {currentView === "dashboard" ? (
            <TopBar
              startQuery={startQuery}
              endQuery={endQuery}
              startCoords={startCoords}
              endCoords={endCoords}
              pickMode={pickMode}
              onPickModeChange={setPickMode}
              onStartChange={handleStartChange}
              onEndChange={handleEndChange}
              onSearch={handleSearch}
              onLocate={() => detectLocation(true)}
              onMenuToggle={() => setIsMobileMenuOpen(true)}
              onShowDetails={() => setShowRightPanel(!showRightPanel)}
            />
        ) : (
          <div className="md:hidden bg-white dark:bg-slate-900 p-4 rounded-2xl flex items-center gap-4 shadow-sm border border-transparent dark:border-slate-800">
            <button onClick={() => setIsMobileMenuOpen(true)}>
              <Menu size={24} className="text-gray-600" />
            </button>
            <h2 className="font-bold text-gray-800 capitalize">{currentView.replace('-', ' ')}</h2>
          </div>
        )}

        {renderMainContent()}

        {currentView === "dashboard" && (
          <MobileRouteSelector routes={routeSummaries} />
        )}

        <EmergencyBar contacts={contacts} location={startCoords} address={startQuery} />
      </div>
    </div>
  );
}
