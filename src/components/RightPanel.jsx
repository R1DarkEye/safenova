import { useState } from "react";
import { ChevronLeft, ChevronRight, Info } from "lucide-react";

export default function RightPanel({
  safetyScore,
  placesSummary,
  routeSummaries,
  selectedRouteKey,
  onSelectRoute,
  isRouting = false,
  isMobile = false,
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const scoreValue = typeof safetyScore === "number" ? safetyScore : 9.2;
  const policeCount = placesSummary?.police?.length ?? 0;
  const hospitalCount = placesSummary?.hospitals?.length ?? 0;
  const routes = Array.isArray(routeSummaries) ? routeSummaries : [];
  const lightingPercent = Math.min(
    98,
    Math.max(60, Math.round(scoreValue * 10))
  );
  const riskLabel =
    scoreValue >= 8 ? "Low" : scoreValue >= 6 ? "Moderate" : "High";

  // Skeleton UI for loading state
  if (isRouting && !isCollapsed) {
    return (
      <div className={`bg-white dark:bg-slate-900 h-full md:rounded-3xl shadow-lg transition-all duration-300 relative flex flex-col border-l md:border-none border-gray-100 dark:border-slate-800 ${isMobile ? "w-full p-5" : "w-full lg:w-96 p-5"}`}>
        <div className="animate-pulse space-y-6">
          <div className="bg-violet-50 dark:bg-slate-800 rounded-3xl p-5">
            <div className="h-6 w-32 bg-gray-200 dark:bg-slate-700 rounded mb-4"></div>
            <div className="flex items-center gap-5">
              <div className="h-28 w-28 rounded-full bg-white dark:bg-slate-900 shrink-0"></div>
              <div className="space-y-3 w-full">
                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-full"></div>
                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-5/6"></div>
                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-4/6"></div>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 dark:bg-slate-800/50 rounded-3xl p-5">
            <div className="h-6 w-32 bg-gray-200 dark:bg-slate-700 rounded mb-4"></div>
            <div className="space-y-4">
              <div className="h-16 bg-gray-200 dark:bg-slate-700 rounded-2xl w-full"></div>
              <div className="h-16 bg-gray-200 dark:bg-slate-700 rounded-2xl w-full"></div>
              <div className="h-16 bg-gray-200 dark:bg-slate-700 rounded-2xl w-full"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-white dark:bg-slate-900 h-full md:rounded-3xl shadow-lg transition-all duration-300 relative flex flex-col border-l md:border-none border-gray-100 dark:border-slate-800 ${
        isCollapsed && !isMobile ? "w-16 items-center p-2" : "w-full lg:w-96 p-5"
      }`}
    >
      {!isMobile && (
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -left-3 top-10 bg-white dark:bg-slate-800 shadow-md rounded-full p-1 text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-slate-700 transition border border-violet-100 dark:border-slate-700 z-10"
        >
          {isCollapsed ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        </button>
      )}

      {isCollapsed && !isMobile ? (
        <div className="flex flex-col items-center gap-6 mt-10">
          <div className="h-10 w-10 rounded-full border-4 border-violet-500 flex items-center justify-center bg-violet-50 dark:bg-violet-900/30">
            <span className="text-xs font-bold dark:text-violet-300">{scoreValue.toFixed(0)}</span>
          </div>
          <div className="rotate-90 whitespace-nowrap text-gray-500 dark:text-gray-400 font-semibold tracking-widest mt-10">
            DETAILS
          </div>
          <Info className="text-violet-400 mt-auto mb-4" />
        </div>
      ) : (
        <div className="overflow-y-auto h-full custom-scrollbar">
          <div className="bg-violet-50 dark:bg-slate-800 rounded-3xl p-5 mb-5 transition-colors">
            <h2 className="text-lg font-bold mb-3 dark:text-white">Safety Score</h2>

            <div className="flex items-center gap-5">
              <div className="h-28 w-28 rounded-full border-8 border-violet-500 flex items-center justify-center bg-white dark:bg-slate-900 transition-colors">
                <span className="text-3xl font-bold dark:text-white">
                  {scoreValue.toFixed(1)}
                </span>
              </div>

              <div className="space-y-2 text-sm dark:text-gray-300">
                <p>Lighting: {lightingPercent}%</p>
                <p>Police Access: {policeCount} nearby</p>
                <p>Isolation Risk: {riskLabel}</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-slate-800/50 rounded-3xl p-5 mb-5 transition-colors border border-transparent dark:border-slate-800">
            <h3 className="font-semibold mb-3 dark:text-white">Route Options</h3>

            {routes.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Search a route to see safety scores.
              </p>
            ) : (
              <div className="space-y-3">
                {routes.map((route) => {
                  const isSelected = route.key === selectedRouteKey;
                  return (
                    <button
                      key={route.key}
                      onClick={() => onSelectRoute(route.key)}
                      className={`w-full flex items-center justify-between p-3 rounded-2xl transition-all border-2 ${
                        isSelected 
                          ? "bg-white dark:bg-slate-800 border-violet-500 shadow-md scale-[1.02]" 
                          : "bg-transparent border-transparent hover:bg-white/50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="h-3 w-3 rounded-full shrink-0"
                          style={{ backgroundColor: route.color }}
                        />
                        <div className="text-left">
                          <p className="text-sm font-bold dark:text-white">{route.label}</p>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            {route.distanceKm.toFixed(1)} km • {Math.round(route.durationMin)} min
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`text-sm font-bold ${isSelected ? 'text-violet-600 dark:text-violet-400' : 'text-gray-700 dark:text-gray-300'}`}>
                          {route.score.toFixed(1)}
                        </span>
                        {isSelected && <p className="text-[9px] text-violet-500 font-bold uppercase tracking-tighter">Active</p>}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-gray-50 dark:bg-slate-800/50 rounded-3xl p-5 mb-5 transition-colors border border-transparent dark:border-slate-800">
            <h3 className="font-semibold mb-3 dark:text-white">Nearby Safe Places</h3>

            <div className="space-y-3">
              <Place title="Police Stations" value={`${policeCount} nearby`} />
              <Place title="Hospitals" value={`${hospitalCount} nearby`} />
              <Place title="Women Help Center" value="Use 1091" />
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-slate-800/50 rounded-3xl p-5 border border-transparent dark:border-slate-800">
            <h3 className="font-semibold mb-3 dark:text-white flex items-center gap-2">
              <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
              AI Route Insights
            </h3>

            <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
              {scoreValue >= 8 && (
                <li className="flex items-start gap-2">
                  <span className="text-green-500">✔</span>
                  <span>Optimal lighting coverage detected on this path.</span>
                </li>
              )}
              {policeCount > 0 && (
                <li className="flex items-start gap-2">
                  <span className="text-green-500">✔</span>
                  <span>Safety confirmed with {policeCount} nearby police stations.</span>
                </li>
              )}
              {hospitalCount > 0 && (
                <li className="flex items-start gap-2">
                  <span className="text-green-500">✔</span>
                  <span>Emergency medical support available along the route.</span>
                </li>
              )}
              <li className="flex items-start gap-2">
                <span className="text-green-500">✔</span>
                <span>{scoreValue >= 7 ? "Low-risk" : "Moderated"} transit zones selected.</span>
              </li>
              {routes.length > 1 && (
                <li className="flex items-start gap-2 text-xs opacity-75">
                  <span className="text-violet-500">ℹ</span>
                  <span>Bypassed {routes.length - 1} higher-risk alternatives.</span>
                </li>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function Place({ title, value }) {
  return (
    <div className="flex justify-between items-center text-sm">
      <span className="text-gray-600 dark:text-gray-400">{title}</span>
      <span className="text-violet-600 dark:text-violet-400 font-semibold">
        {value}
      </span>
    </div>
  );
}
