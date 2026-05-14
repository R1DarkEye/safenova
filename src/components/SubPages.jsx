import { useState } from "react";
import { Search, History, Star, Bell, Map as MapIcon, User, ShieldCheck, Heart, Siren } from "lucide-react";

export function SafeRoutePage({ recentTrips = [] }) {
  return (
    <div className="flex-1 bg-white dark:bg-slate-900 rounded-3xl shadow-lg p-8 overflow-y-auto transition-colors border border-transparent dark:border-slate-800">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
        <Star className="text-violet-500" /> Safe Route History
      </h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <h3 className="font-semibold text-gray-500 dark:text-gray-400 uppercase text-xs tracking-wider">Quick Access</h3>
          <SavedLocation title="Home" address="Home Address (Editable in Settings)" icon={<Star size={18}/>} />
          <SavedLocation title="Work" address="Work Address (Editable in Settings)" icon={<Star size={18}/>} />
        </div>
        
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-semibold text-gray-500 dark:text-gray-400 uppercase text-xs tracking-wider">Recent Trips & Safety Stats</h3>
          {recentTrips.length === 0 ? (
            <div className="bg-gray-50 dark:bg-slate-800/50 p-10 rounded-3xl border-2 border-dashed border-gray-100 dark:border-slate-800 text-center">
               <History size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
               <p className="text-gray-500 dark:text-gray-400 font-medium">No recent journeys found.</p>
               <p className="text-xs text-gray-400 dark:text-gray-500">Your safe trips will appear here after you search on the Dashboard.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {recentTrips.map(trip => (
                <RecentTrip 
                  key={trip.id} 
                  from={trip.from} 
                  to={trip.to} 
                  date={trip.date} 
                  metrics={trip.metrics}
                />
              )) || []}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function NearbyPlacesPage({ summary, onNavigate }) {
  const police = summary?.police || [];
  const hospitals = summary?.hospitals || [];
  const allPlaces = [...police.map(p => ({...p, type: 'police'})), ...hospitals.map(h => ({...h, type: 'hospital'}))];

  return (
    <div className="flex-1 bg-white dark:bg-slate-900 rounded-3xl shadow-lg p-8 overflow-y-auto transition-colors border border-transparent dark:border-slate-800">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
        <MapIcon className="text-violet-500" /> Safety Directory
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <CategoryCard icon={<Siren className="text-red-500"/>} title="Police" count={`${police.length} nearby`} />
        <CategoryCard icon={<Heart className="text-rose-500"/>} title="Hospitals" count={`${hospitals.length} nearby`} />
        <CategoryCard icon={<ShieldCheck className="text-green-500"/>} title="Safe Zones" count="Verified" />
      </div>

      <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-4">Safety Points Near Last Route</h3>
      <div className="space-y-3">
        {allPlaces.length === 0 ? (
          <p className="text-sm text-gray-400 italic bg-gray-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-dashed dark:border-slate-800">
            No safety points found. Try searching for a route on the Dashboard to see nearby facilities.
          </p>
        ) : (
          allPlaces.map((place, i) => (
            <SafetyPoint 
              key={i}
              title={place.name} 
              distance={`${(place.distance / 1000).toFixed(1)} km`} 
              status="Open Now" 
              type={place.type}
              onNavigate={() => onNavigate(place.lat, place.lng, place.name)}
            />
          ))
        )}
        
        <SafetyPoint 
          title="Women Help Center" 
          distance="Always Available" 
          status="Dial 1091" 
          type="safe-zone" 
          onNavigate={() => window.location.href = "tel:1091"}
        />
      </div>
    </div>
  );
}

export function SettingsPage({ contacts = [], onContactsChange, isDarkMode, onDarkModeChange }) {
  const [localContacts, setLocalContacts] = useState(contacts);

  const handleUpdate = (index, field, value) => {
    const next = [...localContacts];
    next[index] = { ...next[index], [field]: value };
    setLocalContacts(next);
  };

  const handleSave = () => {
    onContactsChange(localContacts);
    alert("Safety Settings Saved!");
  };

  return (
    <div className="flex-1 bg-white dark:bg-slate-900 rounded-3xl shadow-lg p-8 overflow-y-auto transition-colors border border-transparent dark:border-slate-800">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-8 flex items-center gap-2">
        <User className="text-violet-500" /> Safety Settings
      </h2>
      
      <div className="max-w-2xl space-y-8">
        <section>
          <h3 className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-4">Emergency Contacts</h3>
          <div className="space-y-6">
            {localContacts.slice(0, 3).map((contact, i) => (
              <div key={i} className="flex gap-4 p-4 bg-gray-50 dark:bg-slate-800/50 rounded-2xl border border-transparent dark:border-slate-800">
                 <div className="flex-1">
                   <SettingInput 
                    label={`Contact #${i+1} Name`} 
                    value={contact.name} 
                    onChange={(val) => handleUpdate(i, 'name', val)}
                   />
                 </div>
                 <div className="flex-1">
                   <SettingInput 
                    label="Phone Number" 
                    value={contact.number} 
                    onChange={(val) => handleUpdate(i, 'number', val)}
                   />
                 </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-4">App Preferences</h3>
          <div 
            onClick={() => {
              console.log("Toggling Dark Mode. Current:", isDarkMode);
              onDarkModeChange(!isDarkMode);
            }}
            className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800/50 rounded-2xl border border-transparent dark:border-slate-800 cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <div>
              <p className="font-semibold dark:text-white">Dark Mode UI</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Night-friendly interface</p>
            </div>
            <div 
              className={`w-12 h-6 rounded-full relative p-1 transition-colors ${isDarkMode ? 'bg-violet-600' : 'bg-gray-300 dark:bg-slate-700'}`}
            >
              <div className={`w-4 h-4 bg-white rounded-full transition-all shadow-sm ${isDarkMode ? 'ml-6' : 'ml-0'}`}></div>
            </div>
          </div>
        </section>

        <button 
          onClick={handleSave}
          className="w-full bg-violet-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-violet-200 dark:shadow-none hover:bg-violet-700 transition"
        >
          Save All Changes
        </button>
      </div>
    </div>
  );
}

// Sub-components
function SavedLocation({ title, address, icon }) {
  return (
    <div className="flex items-center gap-4 p-4 bg-violet-50 rounded-2xl hover:bg-violet-100 transition cursor-pointer">
      <div className="text-violet-600">{icon}</div>
      <div>
        <p className="font-bold text-gray-800">{title}</p>
        <p className="text-xs text-gray-500">{address}</p>
      </div>
    </div>
  );
}

function RecentTrip({ from, to, date, metrics }) {
  return (
    <div className="bg-white border border-gray-100 rounded-3xl p-5 hover:border-violet-200 transition shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1 mr-4">
          <p className="text-sm font-extrabold text-gray-800 line-clamp-1">{from}</p>
          <div className="h-4 w-px bg-gray-200 my-1 ml-2" />
          <p className="text-sm font-extrabold text-gray-800 line-clamp-1">{to}</p>
          <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase tracking-tighter">{date}</p>
        </div>
        <div className="flex flex-col items-end">
           <div className="bg-violet-100 text-violet-700 px-4 py-2 rounded-2xl text-lg font-black">
            {metrics?.score || "N/A"}
          </div>
          <span className="text-[9px] font-black text-violet-400 uppercase mt-1">Safety Score</span>
        </div>
      </div>

      {metrics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-gray-50">
          <MetricSmall icon={<MapIcon size={14}/>} label="Distance" value={`${metrics.distance}km`} />
          <MetricSmall icon={<Bell size={14}/>} label="Lighting" value={`${metrics.lighting}%`} />
          <MetricSmall icon={<Siren size={14}/>} label="Police" value={metrics.police} />
          <MetricSmall icon={<Heart size={14}/>} label="Hospitals" value={metrics.hospitals} />
        </div>
      )}
    </div>
  );
}

function MetricSmall({ icon, label, value }) {
  return (
    <div className="flex items-center gap-2">
      <div className="text-gray-400">{icon}</div>
      <div>
        <p className="text-[9px] font-bold text-gray-400 uppercase leading-none">{label}</p>
        <p className="text-xs font-bold text-gray-700">{value}</p>
      </div>
    </div>
  );
}

function CategoryCard({ icon, title, count }) {
  return (
    <div className="bg-gray-50 p-6 rounded-3xl text-center hover:bg-white hover:shadow-md transition cursor-pointer border border-transparent hover:border-gray-100">
      <div className="flex justify-center mb-3 text-2xl">{icon}</div>
      <p className="font-bold text-gray-800">{title}</p>
      <p className="text-xs text-gray-500">{count}</p>
    </div>
  );
}

function SafetyPoint({ title, distance, status, type, onNavigate }) {
  return (
    <div className="flex items-center justify-between p-5 bg-white border border-gray-100 rounded-2xl hover:border-violet-200 transition">
      <div className="flex items-center gap-4">
        <div className={`h-2 w-2 rounded-full ${type === 'police' ? 'bg-red-500' : type === 'hospital' ? 'bg-rose-500' : 'bg-green-500'}`} />
        <div>
          <p className="font-bold text-gray-800">{title}</p>
          <p className="text-xs text-gray-500">{distance} • <span className="text-green-600">{status}</span></p>
        </div>
      </div>
      <button 
        onClick={onNavigate}
        className="text-xs font-bold text-violet-600 bg-violet-50 px-4 py-2 rounded-xl hover:bg-violet-100"
      >
        Navigate
      </button>
    </div>
  );
}

function SettingInput({ label, placeholder, value, onChange }) {
  return (
    <div>
      <p className="text-xs font-semibold text-gray-500 mb-1 ml-1">{label}</p>
      <input 
        className="w-full bg-gray-50 rounded-xl px-4 py-3 outline-none border border-transparent focus:border-violet-200" 
        placeholder={placeholder} 
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
