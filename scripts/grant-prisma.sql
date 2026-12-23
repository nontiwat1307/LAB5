-- เปิด MySQL Shell ด้วย root แล้วรันสคริปต์นี้
-- สิทธิ์นี้แก้ปัญหา UPDATE denied ใน migration เก่าของ menus และให้ migrate dev ใช้ shadow DB ได้
CREATE DATABASE IF NOT EXISTS `menus_db`;
CREATE DATABASE IF NOT EXISTS `menus_shadow`;

GRANT ALL PRIVILEGES ON `menus_db`.* TO 'menus_dev'@'localhost';
GRANT ALL PRIVILEGES ON `menus_shadow`.* TO 'menus_dev'@'localhost';
GRANT ALL PRIVILEGES ON `menus_db`.* TO 'menus_dev'@'127.0.0.1';
GRANT ALL PRIVILEGES ON `menus_shadow`.* TO 'menus_dev'@'127.0.0.1';

FLUSH PRIVILEGES;
