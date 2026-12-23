# ใบงานที่ 4 ตอนที่ 7 — ย้าย menus-api จากอาเรย์ในหน่วยความจำมาใช้ MySQL ด้วย Prisma 7 (10301232)

โจทย์ที่เลือก: **7.3 menus** ย้ายทรัพยากร `/v1/menus` ไปเก็บในตาราง `menus` ของ MySQL
เส้นทาง เมท็อด และรูปแบบคำตอบคงเดิมตามใบงานที่ 2–3 (เพิ่มเขตข้อมูล `sku` และ `createdAt` ในคำตอบ)
ส่วน `equipments` และ `bookings` ยังเป็นข้อมูลในหน่วยความจำเหมือนเดิม ไม่ได้แตะต้อง (เปลี่ยนเฉพาะ `import` ให้ลงท้าย `.js`)

## เครื่องมือที่ใช้

| รายการ | รุ่น | หมายเหตุ |
| --- | --- | --- |
| Prisma / `@prisma/client` | 7.10.1 (ตรึงรุ่น) | `@prisma/adapter-mariadb` 7.10.1 |
| MySQL | 8.x | ฐานข้อมูล `menus_db` ผู้ใช้ `menus_dev` |
| โมดูล | ESM (`"type": "module"`, NodeNext) | import ภายในโครงการลงท้าย `.js` ทุกบรรทัด |
| TypeScript | 5.9.x (`^5.7.0` เดิม) | Nest CLI 11 ใช้งานได้กับ TypeScript 7.0.2 ไม่ได้ (ดูหัวข้อ "ข้อควรทราบ") |

## เตรียมฐานข้อมูล (ทำครั้งเดียว)

```sql
CREATE DATABASE menus_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'menus_dev'@'127.0.0.1' IDENTIFIED BY 'ตั้งรหัสผ่านของตนเอง';
GRANT ALL PRIVILEGES ON menus_db.* TO 'menus_dev'@'127.0.0.1';
-- Prisma Migrate ต้องสร้างฐาน shadow ชั่วคราวตอน migrate dev
GRANT ALL PRIVILEGES ON `prisma_migrate_shadow_db%`.* TO 'menus_dev'@'127.0.0.1';
FLUSH PRIVILEGES;
```

คัดลอก `.env.example` เป็น `.env` แล้วแก้รหัสผ่านให้ตรง (`.env` ถูกกันไว้ใน `.gitignore` แล้ว)

## วิธีรัน

```bash
npm install
npx prisma generate          # สร้าง Client ที่ src/generated/prisma (ต้องทำก่อน build)
npx prisma migrate deploy    # สั่ง Migration ทั้งสามไฟล์ (ใช้ migrate dev ได้เช่นกันบนเครื่องพัฒนา)
npx prisma db seed           # ใส่ข้อมูลตั้งต้น 10 รายการ สั่งซ้ำกี่ครั้งก็ได้ผลเท่าเดิม
npm run start:dev
```

เปิดไฟล์ `http/menus.http` ด้วยส่วนขยาย **REST Client** แล้วสั่งทั้งไฟล์จากบนลงล่าง
(ไฟล์สั่งซ้ำได้ เพราะรายการที่สร้างระหว่างทดสอบถูกลบก่อนจบไฟล์)

## ตารางและ Migration

| คอลัมน์ | ชนิดใน MySQL | ข้อบังคับ |
| --- | --- | --- |
| id | INT | Primary Key, AUTO_INCREMENT |
| name | VARCHAR(120) | NOT NULL |
| shop | VARCHAR(60) | NOT NULL (เขตข้อมูลเดิมของใบงานที่ 2) |
| category | VARCHAR(30) | NOT NULL (Zod จำกัดเป็น rice / noodle / drink / dessert) |
| price | DECIMAL(10, 2) | NOT NULL ใช้ Decimal กับจำนวนเงินเสมอ ไม่ใช้ Float |
| spicyLevel | INT | NOT NULL (Zod จำกัด 0 ถึง 5) |
| sku | VARCHAR(20) | NOT NULL, **UNIQUE** (`menus_sku_key`) |
| createdAt | DATETIME(3) | ฐานข้อมูลใส่เวลาให้เอง |

| ลำดับ | โฟลเดอร์ใน `prisma/migrations/` | ทำอะไร |
| --- | --- | --- |
| 1 | `20261215090000_create_menus_table` | สร้างตาราง `menus` (ยังไม่มี sku) |
| 2 | `20261215091500_add_sku_to_menus` | เพิ่ม `sku` แบบรับ NULL พร้อม unique index เพื่อไม่ให้ตารางที่มีข้อมูลอยู่แล้วถูกปฏิเสธ |
| 3 | `20261215093000_make_menus_sku_required` | เติม `sku` ที่ไม่ซ้ำให้แถวเดิมทุกแถว (`MN-0001` จาก id) แล้วเปลี่ยนเป็น NOT NULL |

ขั้นที่ 3 แก้ไฟล์ SQL ที่ Prisma สร้างให้เพิ่มคำสั่ง `UPDATE` ก่อน `ALTER` เพราะ Prisma เติมค่าให้แถวเดิมเองไม่ได้
รูปแบบรหัสตรงกับ `src/menus/menus.data.ts` จึงได้ผลเหมือนกันไม่ว่าข้อมูลมาจาก seed หรือจากแถวเดิมที่ถูกเติมค่า

## รูปแบบข้อผิดพลาด

| สถานการณ์ | รหัส | ที่มา |
| --- | --- | --- |
| `:id`, Body หรือ Query ผิดรูปแบบ | 400 + `errors[{ field, message }]` | Zod ผ่าน `ZodValidationPipe` (ชั้นแรก ที่ขอบระบบ) |
| ข้อความยาวเกินคอลัมน์ (Prisma P2000) | 400 + `errors[]` | ฐานข้อมูล (ชั้นที่สอง) |
| `sku` ซ้ำ (Prisma P2002) | 409 + `errors[{ field: 'sku', ... }]` | ฐานข้อมูล Unique Constraint |
| ไม่พบรายการ (หรือ Prisma P2025) | 404 + `statusCode`, `message` | Service |

`PATCH` ตรวจกฎข้ามเขตข้อมูล (drink / dessert ต้องมี `spicyLevel = 0`) กับแถวเดิมในฐานข้อมูลด้วย
การค้นหา `/search` ส่งคำค้นเป็นพารามิเตอร์ของ `$queryRaw` และใช้ `LOCATE` จึงค้นตามตัวอักษร (`%` และ `_` ไม่ใช่ตัวแทนอักขระ) และไม่เสี่ยง SQL Injection

## โครงสร้างที่เพิ่มและเปลี่ยน

```
prisma/
  schema.prisma                 model Menu (@@map("menus"))
  seed.ts                       upsert ด้วย id คงที่ 1-10
  migrations/                   สามโฟลเดอร์ + migration_lock.toml
prisma7.config.ts               ตั้งค่า CLI (schema, migrations, seed, DATABASE_URL)
src/
  prisma/prisma.service.ts      สืบทอด PrismaClient + PrismaMariaDb, เชื่อมต่อ/ปิดตาม lifecycle ของ NestJS
  prisma/prisma.module.ts       providers + exports
  menus/                        Service ใช้ Prisma แทนอาเรย์, Controller ตรวจ :id ด้วย Zod (MenuIdSchema)
  main.ts                       เพิ่ม app.enableShutdownHooks()
http/menus.http                 กรณีสำเร็จ + 409 + 404 + 400 (ตรวจกับฐานข้อมูลจริงแล้ว)
```

## ข้อควรทราบ

- **TypeScript**: ใบงานระบุ TypeScript 7.0.2 แต่ Nest CLI รุ่น 11 และ 12 ต้องใช้ compiler API ซึ่ง TypeScript 7.0 ยังไม่มี (จะกลับมาใน 7.1)
  โครงการนี้จึงคง TypeScript 5.9 ไว้เพื่อให้ `npm run build` และ `npm run start:dev` ทำงานได้ ผล `tsc` ตรวจชนิดเหมือนกัน
- **ลำดับ Client**: ต้องสั่ง `npx prisma generate` ก่อน `npm run build` ทุกครั้งที่ clone ใหม่ เพราะ `src/generated/prisma` ไม่ถูกเก็บใน Git
- **เปลี่ยนโครงสร้างตาราง** ต้องผ่าน `prisma migrate dev` เสมอ ห้ามใช้ `prisma db push`


## ใบงานที่ 5: ร้านอาหารและการอ่านความสัมพันธ์ด้วย Prisma

ไฟล์งานเพิ่มเติมอยู่ใน `prisma/`, `src/restaurants/`, `http/restaurants.http` และ `docs/ASSIGNMENT-5-NOTES.md`

เริ่มต้นใช้งาน: คัดลอก `.env.example` เป็น `.env` แล้วใส่รหัสผ่าน MySQL ของตนเอง จากนั้นรัน `npm install`, `npx prisma generate`, `npx prisma migrate dev`, `npx tsx prisma/seed-restaurants.ts` และ `npm run build` ตามลำดับในคู่มือ
# LAB5
