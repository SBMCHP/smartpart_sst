import React, { useState, useEffect } from 'react';
import { ParkingData, ParkingSpace, Lane } from '../types';
import { getParkingData, saveParkingData } from '../services/storageService';
import { FloorplanMap } from './FloorplanMap';
import { Save, Plus, RotateCw, Trash2, LayoutGrid, List } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<ParkingData | null>(null);
  const [activeTab, setActiveTab] = useState<'TABLE' | 'MAP'>('TABLE');
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [isDrawingMode, setIsDrawingMode] = useState(false);

  useEffect(() => {
    setData(getParkingData());
  }, []);

  const handleSave = () => {
    if (data) {
      saveParkingData(data);
      setUnsavedChanges(false);
      alert('Configuration saved successfully!');
    }
  };

  const updateSpace = (updatedSpace: ParkingSpace) => {
    if (!data) return;
    const newSpaces = data.spaces.map(s => s.id === updatedSpace.id ? updatedSpace : s);
    setData({ ...data, spaces: newSpaces });
    setUnsavedChanges(true);
  };

  const updateLanes = (updatedLanes: Lane[]) => {
      if(!data) return;
      setData({...data, lanes: updatedLanes});
      setUnsavedChanges(true);
  }

  const handleOwnerChange = (spaceId: string, newOwner: string) => {
    if (!data) return;
    const space = data.spaces.find(s => s.id === spaceId);
    if (space) {
      updateSpace({ ...space, ownerId: newOwner.trim() === '' ? null : newOwner });
    }
  };

  const rotateSpace = (spaceId: string) => {
      if(!data) return;
      const space = data.spaces.find(s => s.id === spaceId);
      if(space){
          updateSpace({...space, rotation: (space.rotation + 90) % 360});
      }
  }

  if (!data) return <div>Loading...</div>;

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <header className="bg-white shadow px-6 py-4 flex justify-between items-center z-10">
        <h1 className="text-xl font-bold text-slate-800">Admin Dashboard</h1>
        <div className="flex space-x-4">
          <div className="flex bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('TABLE')}
              className={`px-4 py-2 rounded-md flex items-center space-x-2 text-sm font-medium transition-colors ${activeTab === 'TABLE' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <List size={16} />
              <span>Assignments</span>
            </button>
            <button
              onClick={() => setActiveTab('MAP')}
              className={`px-4 py-2 rounded-md flex items-center space-x-2 text-sm font-medium transition-colors ${activeTab === 'MAP' ? 'bg-white shadow text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <LayoutGrid size={16} />
              <span>Floorplan</span>
            </button>
          </div>
          <button
            onClick={handleSave}
            disabled={!unsavedChanges}
            className={`px-4 py-2 rounded-md flex items-center space-x-2 text-white font-medium shadow-sm transition-all
                ${unsavedChanges ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-slate-300 cursor-not-allowed'}
            `}
          >
            <Save size={18} />
            <span>Save Changes</span>
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden p-6">
        {activeTab === 'TABLE' ? (
          <div className="bg-white rounded-lg shadow overflow-hidden h-full flex flex-col">
            <div className="overflow-auto flex-1">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Space #</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Registered Badge ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Status</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.spaces.sort((a,b) => a.label.localeCompare(b.label, undefined, {numeric: true})).map((space) => (
                    <tr key={space.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{space.label}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <input
                          type="text"
                          value={space.ownerId || ''}
                          onChange={(e) => handleOwnerChange(space.id, e.target.value)}
                          placeholder="Unassigned"
                          className="border border-gray-300 rounded px-2 py-1 w-full max-w-[150px] focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${space.ownerId ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                          {space.ownerId ? 'Occupied' : 'Vacant'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onClick={() => handleOwnerChange(space.id, '')} className="text-red-600 hover:text-red-900">Clear</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-full gap-4">
            <div className="bg-white p-4 rounded-lg shadow flex space-x-4 items-center">
                <span className="text-sm font-medium text-slate-600">Editor Tools:</span>
                <button 
                  onClick={() => setIsDrawingMode(!isDrawingMode)} 
                  className={`flex items-center space-x-1 px-3 py-1.5 rounded text-sm ${isDrawingMode ? 'bg-indigo-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}
                >
                    <span>{isDrawingMode ? 'Stop Drawing' : 'Start Drawing'}</span>
                </button>
                <button 
                  onClick={() => {
                    setData({ ...data, drawingStrokes: [] });
                    setUnsavedChanges(true);
                  }} 
                  className="flex items-center space-x-1 px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded text-sm"
                >
                    <Trash2 size={16} /> <span>Clear Drawing</span>
                </button>
                <div className="text-xs text-slate-500 ml-auto">
                    {isDrawingMode ? 'Click and drag to draw on the map.' : 'Drag spaces to move. Click spaces in Table view to edit IDs.'}
                </div>
            </div>
            
            <div className="flex-1 overflow-hidden bg-slate-200 rounded-lg shadow-inner relative">
                <FloorplanMap 
                    spaces={data.spaces}
                    lanes={data.lanes}
                    drawingStrokes={data.drawingStrokes}
                    mode="EDIT_LAYOUT"
                    drawingMode={isDrawingMode}
                    onSpaceUpdate={updateSpace}
                    onLaneUpdate={updateLanes}
                    onStrokesUpdate={(strokes) => {
                      setData({ ...data, drawingStrokes: strokes });
                      setUnsavedChanges(true);
                    }}
                />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
