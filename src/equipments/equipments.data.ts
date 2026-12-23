export const EQUIPMENT_TYPES = ['camera', 'laptop', 'sensor', 'projector'] as const;
export const EQUIPMENT_STATUSES = ['available', 'borrowed', 'repair'] as const;

export type Equipment = {
  id: number;
  name: string;
  type: (typeof EQUIPMENT_TYPES)[number];
  status: (typeof EQUIPMENT_STATUSES)[number];
  pricePerDay: number;
  year: number;
};

export const equipments: Equipment[] = [
  { id: 1, name: 'กล้อง Canon EOS 90D', type: 'camera', status: 'available', pricePerDay: 250, year: 2562 },
  { id: 2, name: 'โน้ตบุ๊ก Dell Latitude 5420', type: 'laptop', status: 'borrowed', pricePerDay: 150, year: 2564 },
  { id: 3, name: 'เซนเซอร์วัดอุณหภูมิ DHT22', type: 'sensor', status: 'available', pricePerDay: 20, year: 2565 },
  { id: 4, name: 'โปรเจกเตอร์ Epson EB-X06', type: 'projector', status: 'repair', pricePerDay: 300, year: 2560 },
  { id: 5, name: 'กล้อง Sony A7 III', type: 'camera', status: 'borrowed', pricePerDay: 500, year: 2563 },
  { id: 6, name: 'โน้ตบุ๊ก Lenovo ThinkPad T14', type: 'laptop', status: 'available', pricePerDay: 180, year: 2566 },
  { id: 7, name: 'เซนเซอร์ความชื้นในดิน', type: 'sensor', status: 'available', pricePerDay: 30, year: 2566 },
  { id: 8, name: 'โปรเจกเตอร์ BenQ MH535', type: 'projector', status: 'available', pricePerDay: 350, year: 2567 },
  { id: 9, name: 'โน้ตบุ๊ก MacBook Air M2', type: 'laptop', status: 'repair', pricePerDay: 400, year: 2565 },
  { id: 10, name: 'เซนเซอร์วัดระยะ Ultrasonic', type: 'sensor', status: 'borrowed', pricePerDay: 25, year: 2567 },
];
