export const ROOMS = ['R301', 'R302', 'R401', 'R402'] as const;

export type Booking = {
  id: number;
  room: (typeof ROOMS)[number];
  bookedBy: string;
  date: string; // YYYY-MM-DD
  startHour: number;
  hours: number;
};

export const bookings: Booking[] = [
  { id: 1, room: 'R301', bookedBy: 'ธนกฤต วงศ์เรือง', date: '2026-12-01', startHour: 9, hours: 2 },
  { id: 2, room: 'R302', bookedBy: 'ปวีณา สุขเจริญ', date: '2026-12-01', startHour: 13, hours: 3 },
  { id: 3, room: 'R401', bookedBy: 'อนุชา พรหมมา', date: '2026-12-02', startHour: 8, hours: 1 },
  { id: 4, room: 'R402', bookedBy: 'สิรินทร์ ใจงาม', date: '2026-12-02', startHour: 10, hours: 4 },
  { id: 5, room: 'R301', bookedBy: 'สิรินทร์ ใจงาม', date: '2026-12-03', startHour: 14, hours: 2 },
  { id: 6, room: 'R302', bookedBy: 'ธนกฤต วงศ์เรือง', date: '2026-12-03', startHour: 9, hours: 2 },
  { id: 7, room: 'R401', bookedBy: 'ปวีณา สุขเจริญ', date: '2026-12-04', startHour: 15, hours: 3 },
  { id: 8, room: 'R402', bookedBy: 'อนุชา พรหมมา', date: '2026-12-04', startHour: 11, hours: 1 },
  { id: 9, room: 'R301', bookedBy: 'ปวีณา สุขเจริญ', date: '2026-12-02', startHour: 16, hours: 2 },
  { id: 10, room: 'R301', bookedBy: 'อนุชา พรหมมา', date: '2026-12-01', startHour: 18, hours: 1 },
];
