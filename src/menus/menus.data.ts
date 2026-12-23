export const MENU_CATEGORIES = ['rice', 'noodle', 'drink', 'dessert'] as const;

export type MenuCategory = (typeof MENU_CATEGORIES)[number];

/** รูปแบบข้อมูลตั้งต้นของเมนู (ใช้กับ prisma/seed.ts) id คงที่ 1-10 เพื่อให้ upsert ซ้ำได้ */
export type MenuSeed = {
  id: number;
  name: string;
  shop: string;
  category: MenuCategory;
  price: number;
  spicyLevel: number;
  sku: string;
};

export const menus: MenuSeed[] = [
  { id: 1, name: 'ข้าวกะเพราหมูกรอบ', shop: 'ร้านป้าแดง', category: 'rice', price: 55, spicyLevel: 3, sku: 'MN-0001' },
  { id: 2, name: 'ข้าวมันไก่', shop: 'ร้านลุงชัย', category: 'rice', price: 45, spicyLevel: 0, sku: 'MN-0002' },
  { id: 3, name: 'ก๋วยเตี๋ยวเรือหมู', shop: 'ร้านป้าแดง', category: 'noodle', price: 50, spicyLevel: 2, sku: 'MN-0003' },
  { id: 4, name: 'ผัดไทยกุ้งสด', shop: 'ร้านลุงชัย', category: 'noodle', price: 70, spicyLevel: 1, sku: 'MN-0004' },
  { id: 5, name: 'ชาเย็น', shop: 'ร้านน้ำใส', category: 'drink', price: 25, spicyLevel: 0, sku: 'MN-0005' },
  { id: 6, name: 'กาแฟเย็น', shop: 'ร้านน้ำใส', category: 'drink', price: 35, spicyLevel: 0, sku: 'MN-0006' },
  { id: 7, name: 'บัวลอยไข่หวาน', shop: 'ร้านหวานเย็น', category: 'dessert', price: 30, spicyLevel: 0, sku: 'MN-0007' },
  { id: 8, name: 'ข้าวเหนียวมะม่วง', shop: 'ร้านหวานเย็น', category: 'dessert', price: 60, spicyLevel: 0, sku: 'MN-0008' },
  { id: 9, name: 'ส้มตำไทยไข่เค็ม', shop: 'ร้านป้าแดง', category: 'rice', price: 40, spicyLevel: 5, sku: 'MN-0009' },
  { id: 10, name: 'บะหมี่เกี๊ยวหมูแดง', shop: 'ร้านลุงชัย', category: 'noodle', price: 55, spicyLevel: 0, sku: 'MN-0010' },
];
