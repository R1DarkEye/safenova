export default function MobileRouteSelector({ routes, onSelect }) {
  if (!routes || routes.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-3 md:hidden overflow-x-auto no-scrollbar flex gap-3">
      {routes.map((route) => (
        <button
          key={route.key}
          onClick={() => onSelect && onSelect(route)}
          className="flex-shrink-0 flex items-center gap-3 bg-gray-50 p-2 px-4 rounded-xl border-2 border-transparent active:border-violet-500 transition-all"
        >
          <div 
            className="h-8 w-8 rounded-full border-2 flex items-center justify-center shrink-0"
            style={{ borderColor: route.color }}
          >
            <span className="text-xs font-bold">{route.score.toFixed(1)}</span>
          </div>
          <div className="text-left">
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{route.label}</p>
            <p className="text-xs font-semibold text-gray-800">{route.distanceKm.toFixed(1)}km • {Math.round(route.durationMin)}m</p>
          </div>
        </button>
      ))}
    </div>
  );
}
