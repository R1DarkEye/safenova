import { Menu, Info, Search, Locate } from "lucide-react";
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
    <div className="bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl shadow-lg p-3 md:p-4 flex flex-col gap-3 transition-colors border border-transparent dark:border-slate-800">
      <div className="flex items-center gap-2 md:gap-4">
        <button
          onClick={onMenuToggle}
          className="md:hidden p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg"
        >
          <Menu size={24} />
        </button>

        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4">
          <div className="relative group">
            <input
              type="text"
              placeholder="Start location"
              className="w-full bg-violet-50/50 dark:bg-slate-800 rounded-xl pl-4 pr-12 py-3 md:py-3.5 outline-none border-2 border-transparent focus:border-violet-200 dark:focus:border-violet-900 transition-all dark:text-white"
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
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-violet-500 hover:bg-violet-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <Locate size={18} />
            </button>
            {activeField === "start" && startSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 shadow-xl rounded-2xl z-[1000] border border-gray-100 dark:border-slate-700 overflow-hidden">
                {startSuggestions.map((place, idx) => (
                  <div
                    key={idx}
                    className="px-4 py-3 hover:bg-violet-50 dark:hover:bg-slate-700 cursor-pointer text-sm dark:text-gray-200 transition-colors"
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
              className="w-full bg-violet-50/50 dark:bg-slate-800 rounded-xl px-4 py-3 md:py-3.5 outline-none border-2 border-transparent focus:border-violet-200 dark:focus:border-violet-900 transition-all dark:text-white"
              value={endQuery}
              onChange={(e) => onEndChange(e.target.value)}
              onFocus={() => setActiveField("end")}
            />
            {activeField === "end" && endSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 shadow-xl rounded-2xl z-[1000] border border-gray-100 dark:border-slate-700 overflow-hidden">
                {endSuggestions.map((place, idx) => (
                  <div
                    key={idx}
                    className="px-4 py-3 hover:bg-violet-50 dark:hover:bg-slate-700 cursor-pointer text-sm dark:text-gray-200 transition-colors"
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

      <div className="flex items-center justify-between gap-2 md:gap-4 overflow-x-auto no-scrollbar pb-1">
        <div className="flex items-center gap-2 md:gap-4 shrink-0">
          <button
            onClick={() => onPickModeChange(pickMode === "start" ? null : "start")}
            className={`text-xs font-bold px-4 py-2 rounded-xl transition border ${
              pickMode === "start"
                ? "bg-violet-600 text-white border-violet-600"
                : "bg-violet-50 dark:bg-slate-800 text-violet-600 dark:text-violet-400 border-transparent hover:bg-violet-100 dark:hover:bg-slate-700"
            }`}
          >
            {startCoords ? "Start pinned" : "Pick start on map"}
          </button>
          <button
            onClick={() => onPickModeChange(pickMode === "end" ? null : "end")}
            className={`text-xs font-bold px-4 py-2 rounded-xl transition border ${
              pickMode === "end"
                ? "bg-violet-600 text-white border-violet-600"
                : "bg-violet-50 dark:bg-slate-800 text-violet-600 dark:text-violet-400 border-transparent hover:bg-violet-100 dark:hover:bg-slate-700"
            }`}
          >
            {endCoords ? "Destination pinned" : "Pick destination on map"}
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0 md:hidden">
          <button
            onClick={onShowDetails}
            className="p-2.5 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 rounded-xl flex items-center gap-1"
          >
            <Info size={20} />
            <span className="text-[10px] font-bold">Scores</span>
          </button>
          <button
            onClick={handleSearch}
            disabled={isDisabled}
            className={`p-2.5 rounded-xl transition ${
              isDisabled
                ? "bg-gray-100 text-gray-400 dark:bg-slate-800 dark:text-slate-600"
                : "bg-violet-600 text-white shadow-lg shadow-violet-200"
            }`}
          >
            <Search size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
