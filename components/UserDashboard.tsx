import React, { useState, useEffect } from 'react';
import { User, ParkingData, ParkingSpace } from '../types';
import { getParkingData, saveParkingData } from '../services/storageService';
import { FloorplanMap } from './FloorplanMap';
import { Calendar as CalendarIcon, CheckCircle, XCircle, Info, Clock, AlertCircle } from 'lucide-react';

interface UserDashboardProps {
  user: User;
  onLogout: () => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ user, onLogout }) => {
  const [data, setData] = useState<ParkingData | null>(null);
  const [selectedSpace, setSelectedSpace] = useState<ParkingSpace | null>(null);
  const [isMySpace, setIsMySpace] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Form states
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    // Load data periodically to simulate real-time updates
    const load = () => setData(getParkingData());
    load();
    const interval = setInterval(load, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedSpace && data) {
      // Keep selected space logic in sync with data updates
      const updated = data.spaces.find(s => s.id === selectedSpace.id);
      if (updated) setSelectedSpace(updated);
      setIsMySpace(updated?.ownerId === user.id);
    } else {
        setIsMySpace(false);
    }
  }, [selectedSpace, user.id, data]);

  const handleSpaceClick = (space: ParkingSpace) => {
    if (space.ownerId === 'UNUSABLE') return;
    setSelectedSpace(space);
    setStartDate('');
    setEndDate('');
    setActionMessage(null);
  };

  const handleSetAvailability = () => {
    if (!selectedSpace || !data) return;

    if (!startDate || !endDate) {
        alert("Please select both start and end dates.");
        return;
    }

    const newSpaces = data.spaces.map(s => {
      if (s.id === selectedSpace.id) {
        return {
          ...s,
          availabilities: [...s.availabilities, { startDate, endDate }]
        };
      }
      return s;
    });

    const newData = { ...data, spaces: newSpaces };
    saveParkingData(newData);
    setData(newData);
    setActionMessage("Availability added successfully!");
  };

  const handleBookSpace = () => {
      if (!selectedSpace || !data) return;
      const today = new Date().toISOString().split('T')[0];

      // Simple logic: Book for today if available
      // In a real app, we'd ask "For which date?"
      // For this demo, let's assume booking is for a specific date selected or just "Today"
      
      const targetDate = startDate || today;

      // Check if available
      const isAvailable = selectedSpace.ownerId === null || selectedSpace.availabilities.some(a => targetDate >= a.startDate && targetDate <= a.endDate);
      const isBooked = selectedSpace.bookings.some(b => b.date === targetDate);

      if (selectedSpace.ownerId === 'UNUSABLE') {
          alert("This space is not usable.");
          return;
      }
      if (!isAvailable) {
          alert("This space is not marked as available for this date.");
          return;
      }
      if (isBooked) {
          alert("This space is already booked for this date.");
          return;
      }

      const newSpaces = data.spaces.map(s => {
          if (s.id === selectedSpace.id) {
              return {
                  ...s,
                  bookings: [...s.bookings, { date: targetDate, bookedByUserId: user.id }]
              };
          }
          return s;
      });

      const newData = { ...data, spaces: newSpaces };
      saveParkingData(newData);
      setData(newData);
      setActionMessage(`Space ${selectedSpace.label} booked for ${targetDate}!`);
  };

  const clearAvailability = (index: number) => {
      if(!selectedSpace || !data) return;
      const newSpaces = data.spaces.map(s => {
          if(s.id === selectedSpace.id) {
              const newAvail = [...s.availabilities];
              newAvail.splice(index, 1);
              return { ...s, availabilities: newAvail };
          }
          return s;
      });
      const newData = { ...data, spaces: newSpaces };
      saveParkingData(newData);
      setData(newData);
  };

  if (!data) return <div>Loading...</div>;

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <header className="bg-white shadow px-6 py-4 flex justify-between items-center z-20">
        <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-600 rounded-lg">
                <CarIcon className="text-white w-6 h-6" />
            </div>
            <div>
                <h1 className="text-xl font-bold text-slate-800">SmartPark SST</h1>
                <p className="text-xs text-slate-500">Logged in as: <span className="font-mono font-bold text-indigo-600">{user.id}</span></p>
            </div>
        </div>
        <button onClick={onLogout} className="text-sm text-slate-500 hover:text-slate-800 underline">Logout</button>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Map Area */}
        <div className="flex-1 p-6 overflow-hidden flex flex-col">
            <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden flex-1 relative">
                 <FloorplanMap 
                    spaces={data.spaces}
                    lanes={data.lanes}
                    drawingStrokes={data.drawingStrokes}
                    mode="USER_INTERACT"
                    currentUser={user}
                    onSpaceClick={handleSpaceClick}
                    selectedSpaceId={selectedSpace?.id}
                    backgroundImage={data.backgroundImage}
                />
                <div className="absolute bottom-4 left-4 bg-white/90 p-3 rounded-lg shadow backdrop-blur-sm text-xs space-y-2">
                    <div className="flex items-center space-x-2"><div className="w-3 h-3 bg-blue-100 border border-blue-500"></div><span>Your Space</span></div>
                    <div className="flex items-center space-x-2"><div className="w-3 h-3 bg-green-200 border border-green-600"></div><span>Booked by You</span></div>
                    <div className="flex items-center space-x-2"><div className="w-3 h-3 bg-yellow-300 border border-yellow-600 shadow-sm"></div><span>Available to Book</span></div>
                    <div className="flex items-center space-x-2"><div className="w-3 h-3 bg-red-50 border border-red-300"></div><span>Occupied</span></div>
                </div>
            </div>
        </div>

        {/* Sidebar Panel */}
        <div className="w-96 bg-white border-l border-slate-200 shadow-xl overflow-y-auto z-10 p-6">
            {!selectedSpace ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center">
                    <Info size={48} className="mb-4 opacity-50" />
                    <p>Select a parking space on the map to view details or manage availability.</p>
                </div>
            ) : (
                <div className="space-y-6 animate-fadeIn">
                    <div className="border-b pb-4">
                        <h2 className="text-2xl font-bold text-slate-800">Space {selectedSpace.label}</h2>
                        <div className="mt-2 flex items-center space-x-2">
                            <span className="text-sm font-semibold text-slate-500">Owner:</span>
                            <span className="text-sm font-mono bg-slate-100 px-2 py-1 rounded">
                                {selectedSpace.ownerId || "Unassigned"}
                            </span>
                        </div>
                    </div>

                    {actionMessage && (
                        <div className="bg-green-50 text-green-700 p-3 rounded-md text-sm flex items-center">
                            <CheckCircle size={16} className="mr-2" />
                            {actionMessage}
                        </div>
                    )}

                    {isMySpace ? (
                        /* Owner Controls */
                        <div className="space-y-4">
                            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                                <h3 className="font-semibold text-blue-900 mb-2 flex items-center"><CalendarIcon size={18} className="mr-2"/> Manage Availability</h3>
                                <p className="text-xs text-blue-700 mb-4">Set dates when you will be away so others can use your spot.</p>
                                
                                <div className="space-y-3">
                                    <div>
                                        <label className="block text-xs font-medium text-blue-800 mb-1">Start Date</label>
                                        <input 
                                            type="date" 
                                            className="w-full text-sm border-blue-200 rounded focus:ring-blue-500"
                                            value={startDate}
                                            onChange={e => setStartDate(e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-blue-800 mb-1">End Date</label>
                                        <input 
                                            type="date" 
                                            className="w-full text-sm border-blue-200 rounded focus:ring-blue-500"
                                            value={endDate}
                                            onChange={e => setEndDate(e.target.value)}
                                        />
                                    </div>
                                    <button 
                                        onClick={handleSetAvailability}
                                        className="w-full bg-blue-600 text-white py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition"
                                    >
                                        Mark as Open
                                    </button>
                                </div>
                            </div>

                            {selectedSpace.availabilities.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-semibold text-slate-700 mb-2">Current Openings</h4>
                                    <ul className="space-y-2">
                                        {selectedSpace.availabilities.map((a, idx) => (
                                            <li key={idx} className="flex justify-between items-center text-sm bg-slate-50 p-2 rounded border">
                                                <span>{a.startDate} to {a.endDate}</span>
                                                <button onClick={() => clearAvailability(idx)} className="text-red-500 hover:text-red-700">
                                                    <XCircle size={16} />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    ) : (
                        /* Guest Controls */
                        <div className="space-y-4">
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                <h3 className="font-semibold text-slate-900 mb-2">Booking Status</h3>
                                {selectedSpace.availabilities.length === 0 ? (
                                    <div className="flex items-center text-slate-500 text-sm">
                                        <XCircle size={16} className="mr-2 text-red-400" />
                                        <span>Not available for booking.</span>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="text-sm text-green-700 flex items-start">
                                            <CheckCircle size={16} className="mr-2 mt-0.5" />
                                            <div>
                                                <p className="font-medium">Available periods:</p>
                                                <ul className="list-disc list-inside text-xs mt-1">
                                                    {selectedSpace.availabilities.map((a, i) => (
                                                        <li key={i}>{a.startDate} to {a.endDate}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>

                                        <div className="pt-2 border-t">
                                            <label className="block text-xs font-medium text-slate-700 mb-1">Select Date to Book</label>
                                            <input 
                                                type="date" 
                                                className="w-full text-sm border-slate-300 rounded focus:ring-indigo-500 mb-3"
                                                value={startDate}
                                                onChange={e => setStartDate(e.target.value)}
                                            />
                                            <button 
                                                onClick={handleBookSpace}
                                                className="w-full bg-indigo-600 text-white py-2 rounded-md text-sm font-medium hover:bg-indigo-700 transition"
                                            >
                                                Book Spot
                                            </button>
                                            <p className="text-[10px] text-slate-400 mt-2 text-center">First come, first served basis.</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
      </main>
    </div>
  );
};

const CarIcon = ({className}: {className?: string}) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M19.5 9h-15C3.12 9 2 10.12 2 11.5v7c0 .83.67 1.5 1.5 1.5S5 19.33 5 18.5V18h14v.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-7c0-1.38-1.12-2.5-2.5-2.5zm-15 2h15c.28 0 .5.22.5.5v3c0 .28-.22.5-.5.5h-15c-.28 0-.5-.22-.5-.5v-3c0-.28.22-.5.5-.5z"/>
        <path d="M6 14.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5-.67-1.5-1.5-1.5-1.5.67-1.5 1.5zm10.5-1.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zM5 8h14l-1.5-3.5h-11L5 8z" opacity=".3"/>
        <path d="M5 8h14l-1.5-3.5h-11L5 8zm2-2.5h10L18 7H6l1-1.5z"/>
    </svg>
);