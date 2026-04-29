import React, { useRef, useState, useEffect } from 'react';
import { ParkingSpace, Lane, User, Stroke } from '../types';
import { SPOT_WIDTH, SPOT_HEIGHT, CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants';
import { Car, MoreHorizontal } from 'lucide-react';

interface FloorplanMapProps {
  spaces: ParkingSpace[];
  lanes: Lane[];
  mode: 'VIEW' | 'EDIT_LAYOUT' | 'USER_INTERACT';
  currentUser?: User;
  onSpaceUpdate?: (updatedSpace: ParkingSpace) => void;
  onLaneUpdate?: (updatedLanes: Lane[]) => void;
  onSpaceClick?: (space: ParkingSpace) => void;
  selectedSpaceId?: string | null;
  backgroundImage?: string;
  drawingStrokes?: Stroke[];
  onStrokesUpdate?: (strokes: Stroke[]) => void;
  drawingMode?: boolean;
}

export const FloorplanMap: React.FC<FloorplanMapProps> = ({
  spaces,
  lanes,
  mode,
  currentUser,
  onSpaceUpdate,
  onLaneUpdate,
  onSpaceClick,
  selectedSpaceId,
  backgroundImage,
  drawingStrokes = [],
  onStrokesUpdate,
  drawingMode = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragType, setDragType] = useState<'SPACE' | 'LANE' | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [currentStroke, setCurrentStroke] = useState<Stroke | null>(null);

  // Helper to get status color
  const getSpaceStatusColor = (space: ParkingSpace) => {
    // Admin editing mode
    if (mode === 'EDIT_LAYOUT') return 'bg-white border-slate-400';

    if (space.ownerId === 'UNUSABLE') return 'bg-slate-300 border-slate-400 text-slate-500 opacity-60';

    const isMySpace = currentUser && space.ownerId === currentUser.id;
    const today = new Date().toISOString().split('T')[0];
    
    // Check if booked by current user (if they are not owner)
    const bookedByMe = space.bookings.some(b => b.date === today && b.bookedByUserId === currentUser?.id);
    
    // Check if occupied by someone else (booked)
    const isBookedToday = space.bookings.some(b => b.date === today);

    // Check if available today (shared space or made available by owner)
    const isAvailableToday = (space.ownerId === null || space.availabilities.some(a => 
       today >= a.startDate && today <= a.endDate
    )) && !isBookedToday;

    if (isMySpace) return 'bg-blue-100 border-blue-500 text-blue-900';
    if (bookedByMe) return 'bg-green-200 border-green-600 text-green-900';
    // Highlight available spaces in a bold yellow box
    if (isAvailableToday) return 'bg-yellow-300 border-yellow-600 text-yellow-900 shadow-md font-bold';
    if (space.ownerId && space.ownerId !== 'UNUSABLE') return 'bg-red-50 border-red-300 text-slate-400'; // Occupied by owner usually
    
    return 'bg-slate-100 border-slate-300 text-slate-400'; // Unassigned fallback
  };

  const handleContainerMouseDown = (e: React.MouseEvent) => {
    if (drawingMode && mode === 'EDIT_LAYOUT' && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setCurrentStroke({ id: `stroke-${Date.now()}`, points: [{ x, y }], color: '#ff0000', width: 3 });
    }
  };

  const handleMouseDown = (e: React.MouseEvent, id: string, type: 'SPACE' | 'LANE', initialX: number, initialY: number) => {
    if (drawingMode) return; // Ignore drag if drawing
    if (mode !== 'EDIT_LAYOUT') return;
    e.stopPropagation();
    setDraggingId(id);
    setDragType(type);
    setOffset({
      x: e.clientX - initialX,
      y: e.clientY - initialY
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (drawingMode && currentStroke && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setCurrentStroke({
        ...currentStroke,
        points: [...currentStroke.points, { x, y }]
      });
      return;
    }

    if (mode !== 'EDIT_LAYOUT' || !draggingId || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const newX = e.clientX - rect.left - offset.x;
    const newY = e.clientY - rect.top - offset.y;

    // Snap to grid (optional, using 10px grid)
    const snappedX = Math.round(newX / 10) * 10;
    const snappedY = Math.round(newY / 10) * 10;

    if (dragType === 'SPACE' && onSpaceUpdate) {
      const space = spaces.find(s => s.id === draggingId);
      if (space) {
        onSpaceUpdate({ ...space, x: snappedX, y: snappedY });
      }
    } else if (dragType === 'LANE' && onLaneUpdate) {
        const updatedLanes = lanes.map(l => l.id === draggingId ? { ...l, x: snappedX, y: snappedY } : l);
        onLaneUpdate(updatedLanes);
    }
  };

  const handleMouseUp = () => {
    if (drawingMode && currentStroke && onStrokesUpdate) {
      if (currentStroke.points.length > 1) {
        onStrokesUpdate([...drawingStrokes, currentStroke]);
      }
      setCurrentStroke(null);
    }
    setDraggingId(null);
    setDragType(null);
  };

  return (
    <div 
      className="overflow-auto border rounded-lg bg-slate-200 shadow-inner relative w-full h-[600px] select-none"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div 
        ref={containerRef}
        style={{ 
          width: CANVAS_WIDTH, 
          height: CANVAS_HEIGHT,
          backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
        }}
        className={`relative bg-white shadow-sm mx-auto my-4 origin-top-left ${drawingMode ? 'cursor-crosshair' : ''}`}
        onMouseDown={handleContainerMouseDown}
      >
        {/* Drawing Canvas */}
        <svg
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}
        >
          {drawingStrokes.map(stroke => (
            <polyline
              key={stroke.id}
              points={stroke.points.map(p => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke={stroke.color}
              strokeWidth={stroke.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {currentStroke && (
            <polyline
              points={currentStroke.points.map(p => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke={currentStroke.color}
              strokeWidth={currentStroke.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>

        {/* Lanes */}
        {lanes.map(lane => (
          <div
            key={lane.id}
            onMouseDown={(e) => handleMouseDown(e, lane.id, 'LANE', lane.x, lane.y)}
            style={{
              left: lane.x,
              top: lane.y,
              width: lane.width,
              height: lane.height,
              transform: `rotate(${lane.rotation}deg)`,
              position: 'absolute',
              cursor: mode === 'EDIT_LAYOUT' ? 'move' : 'default'
            }}
            className={`bg-slate-300 flex items-center justify-center opacity-50 ${mode === 'EDIT_LAYOUT' ? 'hover:bg-slate-400 border border-slate-500' : ''}`}
          >
            {mode === 'EDIT_LAYOUT' && <span className="text-xs text-slate-600">Lane</span>}
          </div>
        ))}

        {/* Parking Spaces */}
        {spaces.map(space => {
          const colorClass = getSpaceStatusColor(space);
          const isSelected = selectedSpaceId === space.id;
          
          const today = new Date().toISOString().split('T')[0];
          const bookingToday = space.bookings.find(b => b.date === today);
          const bookedUserId = bookingToday?.bookedByUserId;
          
          return (
            <div
              key={space.id}
              onMouseDown={(e) => handleMouseDown(e, space.id, 'SPACE', space.x, space.y)}
              onClick={(e) => {
                e.stopPropagation();
                if (onSpaceClick) onSpaceClick(space);
              }}
              style={{
                left: space.x,
                top: space.y,
                width: SPOT_WIDTH,
                height: SPOT_HEIGHT,
                transform: `rotate(${space.rotation}deg)`,
                position: 'absolute',
                cursor: mode === 'EDIT_LAYOUT' ? 'move' : 'pointer',
                transition: mode !== 'EDIT_LAYOUT' ? 'all 0.2s' : 'none'
              }}
              className={`
                flex flex-col items-center justify-between p-2 border-2 rounded-md shadow-sm
                ${colorClass}
                ${isSelected ? 'ring-4 ring-offset-2 ring-indigo-500 z-10' : 'z-0'}
                ${mode === 'EDIT_LAYOUT' ? 'hover:shadow-md' : 'hover:scale-105 active:scale-95'}
              `}
            >
              <div className="font-bold text-lg">{space.label}</div>
              
              <div className="flex-1 flex items-center justify-center">
                {space.ownerId && mode !== 'EDIT_LAYOUT' && (
                  <Car className="w-6 h-6 opacity-50" />
                )}
              </div>

              <div className="w-full flex flex-col items-center justify-end pb-1">
                  {mode === 'EDIT_LAYOUT' ? (
                    <>
                        <div className="text-[10px] truncate w-full text-center leading-tight">
                        {space.ownerId || '-'}
                        </div>
                        {bookedUserId && (
                            <div className="text-[9px] font-bold text-slate-600 truncate w-full text-center leading-tight">
                                ({bookedUserId})
                            </div>
                        )}
                    </>
                  ) : (
                    <>
                        <div className="text-[10px] font-medium w-full text-center truncate leading-tight">
                        {currentUser?.id === space.ownerId ? 'YOU' : (space.ownerId || 'Free')}
                        </div>
                        {bookedUserId && (
                            <div className="text-[9px] font-bold text-indigo-700 truncate w-full text-center leading-tight">
                                ({currentUser?.id === bookedUserId ? 'YOU' : bookedUserId})
                            </div>
                        )}
                    </>
                  )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};