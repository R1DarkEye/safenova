export default function EmergencyBar({ contacts = [], location, address }) {
  const handleSOS = () => {
    const policeNumber = contacts.find(c => c.name.toLowerCase().includes('police'))?.number || "100";
    
    let message = "EMERGENCY! I need immediate help.";
    if (address && address !== "Current Location") {
      message += ` At: ${address}.`;
    }
    if (location) {
      message += ` Maps: https://maps.google.com/?q=${location.lat},${location.lng}`;
    }

    navigator.clipboard.writeText(message);

    if (navigator.share) {
      navigator.share({
        title: 'Emergency SOS',
        text: message
      }).catch(() => {
        // Fallback if sharing is cancelled or fails
        window.location.href = `tel:${policeNumber}`;
      });
    } else {
      alert(`Location copied to clipboard for SMS. Calling Police (${policeNumber})...`);
      window.location.href = `tel:${policeNumber}`;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl md:rounded-3xl shadow-lg p-3 md:p-4 flex items-center justify-between gap-4 transition-colors">
      <div className="flex gap-4 md:gap-8 overflow-x-auto no-scrollbar py-1">
        {contacts.slice(0, 3).map((contact, i) => (
          <Contact key={i} name={contact.name} number={contact.number} />
        ))}
      </div>

      <button
        onClick={handleSOS}
        className="bg-red-500 hover:bg-red-600 transition text-white px-6 md:px-8 py-2 md:py-3 rounded-full font-bold active:scale-95 shrink-0 shadow-lg shadow-red-200 dark:shadow-none"
      >
        SOS
      </button>
    </div>
  );
}

function Contact({ name, number }) {
  return (
    <div>
      <p className="font-semibold dark:text-white">{name}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400">{number}</p>
    </div>
  );
}
