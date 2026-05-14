import { Menu, Info, Search, Locate, Map as MapIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { searchPlaces } from "../services/geocode";

const MIN_QUERY_LENGTH = 3;

export default function TopBar({
  startQuery,
  endQuery,
  startCoords,
  endCoords,
  pickMode,
  onPickModeChange,
  onStartChange,
  onEndChange,
  onSearch,
  onLocate,
  onMenuToggle,
  onShowDetails,
}) {
  const [activeField, setActiveField] = useState(null);
  const [startSuggestions, setStartSuggestions] = useState([]);
  const [endSuggestions, setEndSuggestions] = useState([]);
  const hasEnd = Boolean(endCoords || endQuery.trim());
  const isDisabled = !hasEnd;

  useEffect(() => {
    const trimmed = startQuery.trim();
    if (trimmed.length < MIN_QUERY_LENGTH || trimmed === "Current Location") {
      setStartSuggestions([]);
      return;
    }

    let isActive = true;
    const timer = setTimeout(async () => {
      try {
        const results = await searchPlaces(trimmed);
        if (isActive) {
          setStartSuggestions(results);
        }
      } catch {
        if (isActive) {
          setStartSuggestions([]);
        }
      }
    }, 350);

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [startQuery]);

  useEffect(() => {
    const trimmed = endQuery.trim();
    if (trimmed.length < MIN_QUERY_LENGTH) {
      setEndSuggestions([]);
      return;
    }

    let isActive = true;
    const timer = setTimeout(async () => {
      try {
        const results = await searchPlaces(trimmed);
        if (isActive) {
          setEndSuggestions(results);
        }
      } catch {
        if (isActive) {
          setEndSuggestions([]);
        }
      }
    }, 350);

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [endQuery]);

  const handleSearch = () => {
    setActiveField(null);
    setStartSuggestions([]);
    setEndSuggestions([]);
    onSearch();
  };

  const handlePickStart = (placeName) => {
    onStartChange(placeName);
    setStartSuggestions([]);
    setActiveField(null);
  };

  const handlePickEnd = (placeName) => {
    onEndChange(placeName);
    setEndSuggestions([]);
    setActiveField(null);
  };

  return (
    <div className="bg-white dark:bg-slate-900 shadow-md p-1.5 md:p-4 flex flex-col gap-1 md:gap-3 transition-colors border-b dark:border-slate-800 md:rounded-3xl md:m-4">
      <div className="flex items-center gap-1.5 md:gap-4">
        <button
          onClick={onMenuToggle}
          className="md:hidden p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg"
        >
          <Menu size={18} />
        </button>

        <div className="flex-1 flex flex-col md:grid md:grid-cols-2 gap-1 md:gap-4">
          <div className="relative group">
            <input
              type="text"
              placeholder="Start location"
              className="w-full bg-violet-50/50 dark:bg-slate-800 rounded-lg md:rounded-xl pl-3 pr-8 py-1.5 md:py-3.5 text-xs md:text-base outline-none border border-transparent focus:border-violet-200 dark:focus:border-violet-900 transition-all dark:text-white"
              value={startQuery}
              onChange={(e) => onStartChange(e.target.value)}
              onFocus={() => setActiveField("start")}
            />
            <button 
              onClick={(e) => {
                e.preventDefault();
                onLocate();
              }}
              title="Use current location"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-violet-500 hover:bg-violet-100 dark:hover:bg-slate-700 rounded-md transition-colors"
            >
              <Locate size={14} />
            </button>
            {activeField === "start" && startSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 shadow-xl rounded-xl z-[1000] border border-gray-100 dark:border-slate-700 overflow-hidden">
                {startSuggestions.map((place, idx) => (
                  <div
                    key={idx}
                    className="px-3 py-2 hover:bg-violet-50 dark:hover:bg-slate-700 cursor-pointer text-xs dark:text-gray-200 transition-colors"
                    onClick={() => handlePickStart(place.display_name)}
                  >
                    {place.display_name}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="relative group">
            <input
              type="text"
              placeholder="Destination"
              className="w-full bg-violet-50/50 dark:bg-slate-800 rounded-lg md:rounded-xl px-3 py-1.5 md:py-3.5 text-xs md:text-base outline-none border border-transparent focus:border-violet-200 dark:focus:border-violet-900 transition-all dark:text-white"
              value={endQuery}
              onChange={(e) => onEndChange(e.target.value)}
              onFocus={() => setActiveField("end")}
            />
            {activeField === "end" && endSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 shadow-xl rounded-xl z-[1000] border border-gray-100 dark:border-slate-700 overflow-hidden">
                {endSuggestions.map((place, idx) => (
                  <div
                    key={idx}
                    className="px-3 py-2 hover:bg-violet-50 dark:hover:bg-slate-700 cursor-pointer text-xs dark:text-gray-200 transition-colors"
                    onClick={() => handlePickEnd(place.display_name)}
                  >
                    {place.display_name}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <button
          onClick={handleSearch}
          disabled={isDisabled}
          className={`hidden md:flex items-center gap-2 px-8 py-3.5 rounded-2xl font-bold transition-all whitespace-nowrap shadow-lg ${
            isDisabled
              ? "bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600"
              : "bg-violet-600 text-white hover:bg-violet-700 shadow-violet-200 dark:shadow-none"
          }`}
        >
          <Search size={20} />
          Find Safe Route
        </button>
      </div>

      <div className="flex items-center justify-between gap-1 md:gap-4 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1 md:gap-4 shrink-0">
          <button
            onClick={() => onPickModeChange(pickMode === "start" ? null : "start")}
            title="Pick start on map"
            className={`text-[9px] md:text-xs font-bold px-2 py-1 md:px-4 md:py-2 rounded-md md:rounded-xl transition border flex items-center gap-1 ${
              pickMode === "start"
                ? "bg-violet-600 text-white border-violet-600"
                : "bg-violet-50 dark:bg-slate-800 text-violet-600 dark:text-violet-400 border-transparent hover:bg-violet-100 dark:hover:bg-slate-700"
            }`}
          >
             <MapIcon size={12} className="md:hidden" />
             <span className={pickMode === "start" ? "" : "hidden md:inline"}>
               {startCoords ? "Pinned" : "Pick Start"}
             </span>
             <span className={pickMode === "start" ? "hidden" : "md:hidden"}>Start</span>
          </button>
          <button
            onClick={() => onPickModeChange(pickMode === "end" ? null : "end")}
            title="Pick destination on map"
            className={`text-[9px] md:text-xs font-bold px-2 py-1 md:px-4 md:py-2 rounded-md md:rounded-xl transition border flex items-center gap-1 ${
              pickMode === "end"
                ? "bg-violet-600 text-white border-violet-600"
                : "bg-violet-50 dark:bg-slate-800 text-violet-600 dark:text-violet-400 border-transparent hover:bg-violet-100 dark:hover:bg-slate-700"
            }`}
          >
            <MapIcon size={12} className="md:hidden" />
            <span className={pickMode === "end" ? "" : "hidden md:inline"}>
              {endCoords ? "Pinned" : "Pick Dest"}
            </span>
            <span className={pickMode === "end" ? "hidden" : "md:hidden"}>Dest</span>
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0 md:hidden">
          <button
            onClick={onShowDetails}
            className="p-1.5 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 rounded-md flex items-center gap-1"
          >
            <Info size={14} />
            <span className="text-[8px] font-bold uppercase">Scores</span>
          </button>
          <button
            onClick={handleSearch}
            disabled={isDisabled}
            className={`p-1.5 rounded-md transition ${
              isDisabled
                ? "bg-gray-100 text-gray-400 dark:bg-slate-800 dark:text-slate-600"
                : "bg-violet-600 text-white shadow-sm"
            }`}
          >
            <Search size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
