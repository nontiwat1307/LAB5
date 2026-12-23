import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client.js';

const CHUNK = 50;
type ContactRow = {
  tatPlaceId: string;
  instagram?: string | null;
  line?: string | null;
  tiktok?: string | null;
  youtube?: string | null;
};

const url = process.env.DATABASE_URL;
if (!url) throw new Error('ต้องกำหนด DATABASE_URL');
const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url) });
const file = new URL('./restaurants-contacts.json', import.meta.url);
const rows: ContactRow[] = JSON.parse(await readFile(file, 'utf8'));
let updated = 0;
let missing = 0;

try {
  for (let i = 0; i < rows.length; i += CHUNK) {
    const chunk = rows.slice(i, i + CHUNK);
    const results = await Promise.all(chunk.map(async (row) => {
      const data = {
        ...(row.instagram?.trim() ? { instagram: row.instagram.trim() } : {}),
        ...(row.line?.trim() ? { line: row.line.trim() } : {}),
        ...(row.tiktok?.trim() ? { tiktok: row.tiktok.trim() } : {}),
        ...(row.youtube?.trim() ? { youtube: row.youtube.trim() } : {}),
      };
      if (Object.keys(data).length === 0) return { count: 0 };
      return prisma.restaurant.updateMany({ where: { tatPlaceId: row.tatPlaceId }, data });
    }));
    for (const result of results) {
      updated += result.count;
      if (result.count === 0) missing++;
    }
    console.log(`อัปเดตแล้ว ${Math.min(i + CHUNK, rows.length)}/${rows.length}`);
  }
  console.log(`เสร็จ: อัปเดตร้าน ${updated} แถว, ไม่พบรหัส/ไม่มีข้อมูล ${missing} รายการ`);
} finally {
  await prisma.$disconnect();
}
