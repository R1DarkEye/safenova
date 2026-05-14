export default function RouteLegend() {
  return (
    <div className="p-4 bg-white rounded-2xl shadow">
      <h3 className="font-semibold mb-3">Route Options</h3>
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: "#22c55e" }}></div>
          <span className="text-sm">Safest Route</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: "#3b82f6" }}></div>
          <span className="text-sm">Shortest Route</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: "#f97316" }}></div>
          <span className="text-sm">Balanced Route</span>
        </div>
      </div>
    </div>
  );
}
