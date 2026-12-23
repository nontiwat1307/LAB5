-- ปลอดภัยกับข้อมูลเดิม: เพิ่มคอลัมน์ nullable จึงไม่ต้องเติมค่าให้ 13,032 แถวเดิม
ALTER TABLE `restaurants`
  ADD COLUMN `instagram` VARCHAR(500) NULL,
  ADD COLUMN `line` VARCHAR(500) NULL,
  ADD COLUMN `tiktok` VARCHAR(500) NULL,
  ADD COLUMN `youtube` VARCHAR(500) NULL;
