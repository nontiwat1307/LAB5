-- ตรวจจำนวนข้อมูลหลัง seed ร้านอาหาร
SELECT COUNT(*) AS restaurants FROM restaurants;
SELECT COUNT(*) AS food_links FROM restaurant_food_types;
SELECT COUNT(*) AS michelin_awards FROM michelin_awards;
SELECT COUNT(*) AS districts FROM districts;
SELECT COUNT(*) AS menus FROM menus;

-- ตรวจโจทย์ 6.5
SELECT COUNT(*) AS instagram_count
FROM restaurants
WHERE instagram IS NOT NULL AND TRIM(instagram) <> '';

SELECT COUNT(*) AS any_contact
FROM restaurants
WHERE instagram IS NOT NULL OR line IS NOT NULL
   OR tiktok IS NOT NULL OR youtube IS NOT NULL;

-- คาดหวังตามใบงาน: 13032, 27515, 84, 599; Instagram 188; any_contact 314
