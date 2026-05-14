import { useState } from "react";
import {
  LayoutDashboard,
  Shield,
  ShieldCheck,
  MapPin,
  History,
  Star,
  Map as MapIcon,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function Sidebar({ activeView, onViewChange, onMobileClose }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div
      className={`bg-white dark:bg-slate-900 h-full md:rounded-3xl shadow-lg transition-all duration-300 relative flex flex-col border-r md:border-none border-gray-100 dark:border-slate-800 ${
        isCollapsed ? "md:w-24 items-center p-3" : "md:w-64 p-6"
      } w-64`}
    >
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="hidden md:flex absolute -right-3 top-10 bg-white dark:bg-slate-800 shadow-md rounded-full p-1 text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-slate-700 transition border border-violet-100 dark:border-slate-700 z-10"
      >
        {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
      </button>

      {/* Mobile Close Button */}
      <button 
        onClick={onMobileClose}
        className="md:hidden absolute right-4 top-6 text-gray-400 hover:text-gray-600"
      >
        <ChevronLeft size={24} />
      </button>

      <div className={`mb-2 ${isCollapsed ? "text-center" : ""}`}>
        <h1
          className={`font-bold text-violet-600 transition-all ${
            isCollapsed ? "text-xl" : "text-3xl"
          }`}
        >
          {isCollapsed ? "SN" : "SafeNova"}
        </h1>
        {!isCollapsed && (
          <p className="text-sm text-gray-500">Smart Routes, Safer You</p>
        )}
      </div>

      <nav className={`space-y-3 mt-10 w-full`}>
        <SidebarItem
          icon={<LayoutDashboard />}
          title="Dashboard"
          active={activeView === "dashboard"}
          onClick={() => onViewChange("dashboard")}
          isCollapsed={isCollapsed}
        />
        <SidebarItem
          icon={<Shield />}
          title="Safe Route"
          active={activeView === "safe-route"}
          onClick={() => onViewChange("safe-route")}
          isCollapsed={isCollapsed}
        />
        <SidebarItem
          icon={<MapPin />}
          title="Nearby Places"
          active={activeView === "nearby"}
          onClick={() => onViewChange("nearby")}
          isCollapsed={isCollapsed}
        />
        <SidebarItem
          icon={<Settings />}
          title="Settings"
          active={activeView === "settings"}
          onClick={() => onViewChange("settings")}
          isCollapsed={isCollapsed}
        />
      </nav>

      {!isCollapsed && (
        <div className="mt-auto bg-violet-50 dark:bg-slate-800/50 border border-violet-100 dark:border-slate-800 rounded-3xl p-5 relative overflow-hidden group">
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
            <span className="text-[10px] font-bold text-green-600 dark:text-green-400 uppercase tracking-tighter">v1.5 Active</span>
          </div>
          <div className="h-14 w-14 rounded-2xl bg-violet-500 mb-4 flex items-center justify-center shadow-lg shadow-violet-200 dark:shadow-none group-hover:rotate-12 transition-transform">
             <ShieldCheck className="text-white" size={28} />
          </div>
          <p className="text-sm font-bold text-violet-900 dark:text-white mb-1">AI Guardian</p>
          <p className="text-[11px] leading-relaxed text-violet-600 dark:text-gray-400">Version 1.5: High-accuracy detection & ultra-compact UI enabled.</p>
        </div>
      )}
    </div>
  );
}

function SidebarItem({ icon, title, active, isCollapsed, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-2xl cursor-pointer transition ${
        active
          ? "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300"
          : "hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-gray-400"
      } ${isCollapsed ? "justify-center" : ""}`}
      title={isCollapsed ? title : ""}
    >
      <div className="shrink-0">{icon}</div>
      {!isCollapsed && <span className="whitespace-nowrap">{title}</span>}
    </div>
  );
}
