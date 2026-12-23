import { z } from 'zod';
import { CrossFieldRule } from '../../common/cross-field-rule.js';
import { paginationShape } from '../../common/schemas/pagination.schema.js';
import { SearchSchema } from '../../common/schemas/search.schema.js';
import { MENU_CATEGORIES } from '../menus.data.js';

export const MenuCategorySchema = z.enum(MENU_CATEGORIES);

/** กฎข้ามเขตข้อมูล: เครื่องดื่ม (drink) และของหวาน (dessert) ต้องมี spicyLevel = 0 เท่านั้น */
export type NoSpicyFields = { category: string; spicyLevel: number };

export const noSpicyRule: CrossFieldRule<NoSpicyFields> = {
  fields: ['category', 'spicyLevel'],
  errorField: 'spicyLevel',
  message: 'เมนูหมวด drink หรือ dessert ต้องมี spicyLevel เป็น 0 เท่านั้น',
  isValid: (d) =>
    !(
      (d.category === 'drink' || d.category === 'dessert') &&
      d.spicyLevel !== undefined &&
      d.spicyLevel !== 0
    ),
};

const menuShape = {
  name: z.string().trim()
    .min(1, 'ต้องระบุชื่อเมนู')
    .max(120, 'ชื่อเมนูยาวเกิน 120 อักขระ'),
  shop: z.string().trim()
    .min(1, 'ต้องระบุชื่อร้าน')
    .max(60, 'ชื่อร้านยาวเกิน 60 อักขระ'),
  category: MenuCategorySchema,
  price: z.number().int('price ต้องเป็นจำนวนเต็ม')
    .min(10, 'price ต้องตั้งแต่ 10 ขึ้นไป')
    .max(500, 'price ต้องไม่เกิน 500'),
  spicyLevel: z.number().int('spicyLevel ต้องเป็นจำนวนเต็ม')
    .min(0, 'spicyLevel ต้องตั้งแต่ 0 ขึ้นไป')
    .max(5, 'spicyLevel ต้องไม่เกิน 5'),
  // รหัสเมนู: คอลัมน์ sku ในฐานข้อมูลมี Unique Constraint (ค่าซ้ำตอบ 409 จาก Service)
  sku: z.string().trim()
    .min(1, 'ต้องระบุรหัสเมนู (sku)')
    .max(20, 'sku ยาวเกิน 20 อักขระ'),
};

const BaseMenuSchema = z.object(menuShape);

const noSpicyRefinement = {
  error: noSpicyRule.message,
  path: [noSpicyRule.errorField],
};

export const CreateMenuSchema = BaseMenuSchema.refine(
  (d) => noSpicyRule.isValid(d),
  noSpicyRefinement,
);

export const UpdateMenuSchema = BaseMenuSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    error: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine((d) => noSpicyRule.isValid(d), noSpicyRefinement);

export const QueryMenusSchema = z.object({
  category: MenuCategorySchema.optional(),
  shop: z.string().trim().min(1, 'shop ต้องเป็นข้อความที่ไม่ว่าง').optional(),
  // ?maxPrice= (ค่าว่าง) ต้องไม่กลายเป็น 0 โดยไม่ตั้งใจ จึงแปลงเป็น undefined ก่อน
  maxPrice: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z.coerce
      .number({ error: 'maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป' })
      .int('maxPrice ต้องเป็นจำนวนเต็ม')
      .min(0, 'maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป')
      .optional(),
  ),
  ...paginationShape,
});

export const SearchMenusSchema = SearchSchema;

/** :id ใน URL ตรวจด้วย Zod เช่นเดียวกับ Body และ Query เพื่อให้ตอบ 400 พร้อม errors[] รูปแบบเดียวกัน */
export const MenuIdSchema = z.object({
  id: z.string()
    .regex(/^-?\d+$/, 'id ต้องเป็นจำนวนเต็ม')
    .transform(Number)
    .pipe(
      z.number().int()
        .min(-2_147_483_648, 'id อยู่นอกช่วงของชนิด INT')
        .max(2_147_483_647, 'id อยู่นอกช่วงของชนิด INT'),
    ),
});

export type MenuIdDto = z.infer<typeof MenuIdSchema>;
export type CreateMenuDto = z.infer<typeof CreateMenuSchema>;
export type UpdateMenuDto = z.infer<typeof UpdateMenuSchema>;
export type QueryMenusDto = z.infer<typeof QueryMenusSchema>;
export type SearchMenusDto = z.infer<typeof SearchMenusSchema>;
