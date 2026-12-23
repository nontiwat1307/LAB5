# ใบงานที่ 5 — หมายเหตุการติดตั้งและตรวจสอบ

## ไฟล์ข้อมูลที่ต้องขอจากผู้สอน
ได้รับไฟล์ `restaurants 1.json` และ `seed-restaurants(1).ts` แล้ว โดยนำมาจัดวางเป็น `prisma/restaurants.json` และ `prisma/seed-restaurants.ts` ให้เรียบร้อย ส่วน `restaurants-contacts.json` สำหรับโจทย์ 6.5 ยังไม่ได้รับ จึงยังรัน seed ช่องทางติดต่อไม่ได้

## ลำดับคำสั่ง
```bash
npx prisma validate
npx prisma generate
npx prisma migrate status
npx prisma migrate dev
npx tsx prisma/seed-restaurants.ts
npx tsx prisma/seed-contacts.ts
npm run build
npm run start:dev
```

> Migration ของ contacts แยกจาก Migration ตารางร้านอาหารตามโจทย์ 6.5 ทั้งสอง Migration อยู่ใน `prisma/migrations` แล้ว คำสั่ง `npx prisma migrate dev` จะนำ Migration ที่ยังไม่เคยใช้ไปทำตามลำดับเวลา

## ตรวจจำนวนข้อมูลหลัง seed ร้านอาหาร
```sql
SELECT COUNT(*) AS restaurants FROM restaurants;
SELECT COUNT(*) AS food_links FROM restaurant_food_types;
SELECT COUNT(*) AS michelin FROM michelin_awards;
SELECT COUNT(*) AS districts FROM districts;
SELECT COUNT(*) AS menus FROM menus;
```
ผลจากไฟล์ข้อมูลที่ได้รับ: restaurants 13032, food_links 27515, michelin 84, districts 598 (นับชื่อเขต/อำเภอไม่ซ้ำภายในจังหวัด) และเมนูเดิมต้องคงอยู่ ทั้งนี้จำนวน districts ต่างจากตัวเลข 599 ที่ระบุในใบงาน ควรตรวจสอบกับผู้สอน

## ตรวจโจทย์ 6.5 หลัง seed ช่องทางติดต่อ
```sql
SELECT COUNT(*) AS instagram_count FROM restaurants WHERE instagram IS NOT NULL AND instagram <> '';
SELECT COUNT(*) AS any_contact FROM restaurants
WHERE instagram IS NOT NULL OR line IS NOT NULL OR tiktok IS NOT NULL OR youtube IS NOT NULL;
SELECT COUNT(*) AS restaurant_count FROM restaurants;
```
ค่าคาดหวัง: Instagram 188, ร้านที่มีอย่างน้อยหนึ่งช่องทาง 314, จำนวนร้านยังเป็น 13032

## หมายเหตุความปลอดภัย
- `prisma/seed-restaurants.ts` และ `prisma/seed-contacts.ts` ไม่ลบข้อมูลเดิม
- Migration ช่องทางติดต่อเพิ่มคอลัมน์ nullable เท่านั้น จึงไม่บังคับเติมข้อมูลย้อนหลัง
- อย่า commit ไฟล์ `.env` ที่มีรหัสผ่านจริงขึ้น Git
- ถ้า Migration เก่าของเมนูยังล้มด้วยสิทธิ์ UPDATE ให้แก้สิทธิ์บัญชีฐานข้อมูลก่อน migrate; ไม่ควรใช้ migrate resolve หรือแก้ประวัติ Migration แบบเดาสุ่ม
