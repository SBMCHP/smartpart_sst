export type Role = 'ADMIN' | 'USER';

export interface User {
  id: string; // Badge ID or 'admin'
  role: Role;
  name?: string;
}

export interface Booking {
  date: string; // ISO Date string YYYY-MM-DD
  bookedByUserId: string;
}

export interface Availability {
  startDate: string;
  endDate: string;
}

export interface ParkingSpace {
  id: string;
  label: string;
  ownerId: string | null; // Badge ID of the permanent owner
  x: number;
  y: number;
  rotation: number; // 0, 90, 180, 270
  availabilities: Availability[]; // Periods owner has set as open
  bookings: Booking[]; // Days currently booked by others
}

export interface Lane {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export interface Stroke {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  width: number;
}

export interface ParkingData {
  spaces: ParkingSpace[];
  lanes: Lane[];
  backgroundImage?: string;
  drawingStrokes?: Stroke[];
}