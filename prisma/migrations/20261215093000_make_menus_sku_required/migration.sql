-- ขั้นที่ 1: เติม sku ที่ไม่ซ้ำกันให้แถวเดิมทุกแถวที่ยังเป็น NULL ก่อนเปลี่ยนข้อบังคับ
-- รูปแบบ MN-0001 (4 หลัก) ตรงกับข้อมูลตั้งต้นใน src/menus/menus.data.ts
-- id ตั้งแต่ 10000 ขึ้นไปใช้เลขเต็มโดยไม่เติมศูนย์ เพราะ LPAD จะตัดเลขที่ยาวเกินความกว้างทิ้ง ซึ่งอาจทำให้ค่าซ้ำกัน
UPDATE `menus`
SET `sku` = CONCAT('MN-', IF(`id` < 10000, LPAD(`id`, 4, '0'), CAST(`id` AS CHAR)))
WHERE `sku` IS NULL;

-- ขั้นที่ 2: เปลี่ยนให้ห้ามว่าง (ทุกแถวมีค่าแล้ว จึงไม่ถูกปฏิเสธ)
-- AlterTable
ALTER TABLE `menus` MODIFY `sku` VARCHAR(20) NOT NULL;
