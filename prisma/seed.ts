import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { menus } from '../src/menus/menus.data.js';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('ต้องกำหนด DATABASE_URL');

const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url) });

try {
  // id คงที่ + upsert (update ว่าง) = สั่ง seed กี่ครั้งก็ได้ผลเท่าเดิม ไม่เพิ่มแถวซ้ำและไม่ทับข้อมูลที่แก้ไว้
  await prisma.$transaction(
    menus.map((menu) =>
      prisma.menu.upsert({
        where: { id: menu.id },
        create: menu,
        update: {},
      }),
    ),
  );
  console.log('ข้อมูลตั้งต้นพร้อมแล้ว', menus.length, 'รายการ');
} finally {
  await prisma.$disconnect();
}
