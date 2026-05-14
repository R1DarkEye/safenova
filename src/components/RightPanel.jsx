import { useState } from "react";
import { ChevronLeft, ChevronRight, Info } from "lucide-react";

export default function RightPanel({
  safetyScore,
  placesSummary,
  routeSummaries,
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
            <h3 className="font-semibold mb-3 dark:text-white">Route Scores</h3>

            {routes.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Search a route to see safety scores.
              </p>
            ) : (
              <div className="space-y-3">
                {routes.map((route) => (
                  <div
                    key={route.key}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: route.color }}
                      />
                      <div>
                        <p className="text-sm font-semibold dark:text-white">{route.label}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {route.condition} - {route.distanceKm.toFixed(1)} km -{" "}
                          {Math.round(route.durationMin)} min
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      {route.score.toFixed(1)}
                    </span>
                  </div>
                ))}
                {routes.length === 1 && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Only one route available for this trip.
                  </p>
                )}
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

          <div className="bg-gray-50 rounded-3xl p-5">
            <h3 className="font-semibold mb-3">AI Route Insights</h3>

            <ul className="space-y-2 text-sm text-gray-700">
              <li>✔ Better lit roads</li>
              <li>✔ More police stations nearby</li>
              <li>✔ Avoids isolated roads</li>
              <li>✔ Slightly longer but safer</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function Place({ title, value }) {
  return (
    <div className="flex justify-between">
      <span>{title}</span>
      <span className="text-violet-600">
        {value}
      </span>
    </div>
  );
}
