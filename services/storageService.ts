import { ParkingData, ParkingSpace, Lane } from '../types';
import { START_NUMBER, END_NUMBER, SPOT_WIDTH, SPOT_HEIGHT } from '../constants';

const STORAGE_KEY = 'sst_parking_data_v7';

const generateInitialData = (): ParkingData => {
  const spaces: ParkingSpace[] = [
    { id: "226", label: "226", x: 55, y: 145, rotation: 0, ownerId: null, availabilities: [], bookings: [] },
    { id: "225", label: "225", x: 115, y: 145, rotation: 0, ownerId: null, availabilities: [], bookings: [] },
    { id: "224", label: "224", x: 175, y: 145, rotation: 0, ownerId: null, availabilities: [], bookings: [] },
    { id: "223", label: "223", x: 260, y: 145, rotation: 0, ownerId: null, availabilities: [], bookings: [] },
    { id: "222", label: "222", x: 320, y: 145, rotation: 0, ownerId: null, availabilities: [], bookings: [] },
    { id: "221", label: "221", x: 420, y: 155, rotation: 0, ownerId: null, availabilities: [], bookings: [] },
    { id: "227", label: "227", x: 100, y: 310, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "228", label: "228", x: 275, y: 360, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "229", label: "229", x: 275, y: 420, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "232", label: "232 CY.", x: 65, y: 415, rotation: 0, ownerId: "CY.", availabilities: [], bookings: [] },
    { id: "231", label: "231 Ray H.", x: 125, y: 415, rotation: 0, ownerId: "Ray H.", availabilities: [], bookings: [] },
    { id: "230", label: "230 King", x: 185, y: 415, rotation: 0, ownerId: "King", availabilities: [], bookings: [] },
    { id: "233", label: "233 Phil L.", x: 65, y: 625, rotation: 0, ownerId: "Phil L.", availabilities: [], bookings: [] },
    { id: "234", label: "234 Tommy", x: 125, y: 625, rotation: 0, ownerId: "Tommy", availabilities: [], bookings: [] },
    { id: "235", label: "235 Willz C.", x: 185, y: 625, rotation: 0, ownerId: "Willz C.", availabilities: [], bookings: [] },
    { id: "236", label: "236 Shaquille", x: 275, y: 625, rotation: 90, ownerId: "Shaquille", availabilities: [], bookings: [] },
    { id: "237", label: "237", x: 275, y: 685, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "214", label: "214", x: 450, y: 665, rotation: 0, ownerId: null, availabilities: [], bookings: [] },
    { id: "220", label: "220 Spencer", x: 470, y: 275, rotation: 90, ownerId: "Spencer", availabilities: [], bookings: [] },
    { id: "219", label: "219", x: 470, y: 335, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "218", label: "218", x: 470, y: 395, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "217", label: "217", x: 470, y: 455, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "201", label: "201", x: 570, y: 275, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "202", label: "202", x: 570, y: 335, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "203", label: "203", x: 570, y: 395, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "204", label: "204", x: 570, y: 455, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "205", label: "205", x: 570, y: 515, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "206", label: "206", x: 570, y: 575, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "216", label: "216", x: 470, y: 515, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "215", label: "215", x: 470, y: 575, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "213", label: "213", x: 470, y: 755, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "212", label: "212", x: 470, y: 815, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "211", label: "211", x: 470, y: 875, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "207", label: "207", x: 570, y: 755, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "208", label: "208", x: 570, y: 815, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "209", label: "209", x: 570, y: 875, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "210", label: "210", x: 520, y: 935, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "200", label: "200", x: 730, y: 260, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "199", label: "199", x: 730, y: 320, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "198", label: "198", x: 730, y: 380, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "197", label: "197", x: 730, y: 440, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "196", label: "196", x: 730, y: 500, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "195", label: "195", x: 730, y: 560, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "194", label: "194", x: 730, y: 640, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "193", label: "193", x: 730, y: 700, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "192", label: "192", x: 730, y: 760, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "191", label: "191", x: 730, y: 820, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "180", label: "180", x: 830, y: 410, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "181", label: "181", x: 830, y: 470, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "182", label: "182", x: 830, y: 530, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "183", label: "183", x: 830, y: 620, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "190", label: "190", x: 740, y: 880, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "189", label: "189", x: 740, y: 940, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "188", label: "188", x: 740, y: 1000, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "184", label: "184", x: 840, y: 880, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "185", label: "185", x: 840, y: 940, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "186", label: "186", x: 840, y: 1000, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "187", label: "187", x: 840, y: 1060, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "179", label: "179", x: 940, y: 300, rotation: 0, ownerId: null, availabilities: [], bookings: [] },
    { id: "178", label: "178", x: 1000, y: 300, rotation: 0, ownerId: null, availabilities: [], bookings: [] },
    { id: "177", label: "177", x: 1060, y: 300, rotation: 0, ownerId: null, availabilities: [], bookings: [] },
    { id: "176-2", label: "176-2", x: 1120, y: 300, rotation: 0, ownerId: null, availabilities: [], bookings: [] },
    { id: "176-1", label: "176-1", x: 1180, y: 300, rotation: 0, ownerId: null, availabilities: [], bookings: [] },
    { id: "175", label: "175", x: 1200, y: 410, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "174", label: "174", x: 1200, y: 470, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "173", label: "173", x: 1200, y: 530, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "172", label: "172", x: 1100, y: 590, rotation: 90, ownerId: null, availabilities: [], bookings: [] },
    { id: "171", label: "171", x: 1100, y: 650, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "170", label: "170", x: 1100, y: 710, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "169", label: "169", x: 1100, y: 770, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "168", label: "168", x: 1100, y: 830, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "167", label: "167", x: 1100, y: 890, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "166", label: "166", x: 1100, y: 950, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "165", label: "165", x: 1100, y: 1010, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "164", label: "164", x: 1100, y: 1070, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "163", label: "163", x: 1100, y: 1130, rotation: 90, ownerId: "UNUSABLE", availabilities: [], bookings: [] },
    { id: "162", label: "162", x: 1200, y: 1070, rotation: 0, ownerId: "UNUSABLE", availabilities: [], bookings: [] }
  ];

  return { spaces, lanes: [] };
};

export const getParkingData = (): ParkingData => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  const initial = generateInitialData();
  saveParkingData(initial);
  return initial;
};

export const saveParkingData = (data: ParkingData): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const resetData = (): ParkingData => {
  const initial = generateInitialData();
  saveParkingData(initial);
  return initial;
};
