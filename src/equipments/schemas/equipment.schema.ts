import { z } from 'zod';
import { CrossFieldRule } from '../../common/cross-field-rule.js';
import { paginationShape } from '../../common/schemas/pagination.schema.js';
import { SearchSchema } from '../../common/schemas/search.schema.js';
import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES, Equipment } from '../equipments.data.js';

export const EquipmentTypeSchema = z.enum(EQUIPMENT_TYPES);
export const EquipmentStatusSchema = z.enum(EQUIPMENT_STATUSES);

/** กฎข้ามเขตข้อมูล: อุปกรณ์ที่กำลังซ่อม (repair) ต้องมี pricePerDay = 0 เท่านั้น */
export const repairPriceRule: CrossFieldRule<Equipment> = {
  fields: ['status', 'pricePerDay'],
  errorField: 'pricePerDay',
  message: 'อุปกรณ์ที่อยู่ระหว่างซ่อม (repair) ต้องมี pricePerDay เป็น 0 เท่านั้น',
  isValid: (d) => !(d.status === 'repair' && d.pricePerDay !== undefined && d.pricePerDay !== 0),
};

const equipmentShape = {
  name: z.string().trim()
    .min(1, 'ต้องระบุชื่ออุปกรณ์')
    .max(120, 'ชื่ออุปกรณ์ยาวเกิน 120 อักขระ'),
  type: EquipmentTypeSchema,
  status: EquipmentStatusSchema,
  pricePerDay: z.number().int('pricePerDay ต้องเป็นจำนวนเต็ม')
    .min(0, 'pricePerDay ต้องไม่ติดลบ')
    .max(5000, 'pricePerDay ต้องไม่เกิน 5000'),
  year: z.number().int('year ต้องเป็นจำนวนเต็ม')
    .min(2550, 'year (พ.ศ.) ต้องตั้งแต่ 2550 ขึ้นไป')
    .max(2569, 'year (พ.ศ.) ต้องไม่เกิน 2569'),
};

const BaseEquipmentSchema = z.object(equipmentShape);

const repairPriceRefinement = {
  error: repairPriceRule.message,
  path: [repairPriceRule.errorField],
};

// POST: z.object() ตัดเขตข้อมูลส่วนเกิน (เช่น id) ทิ้งเงียบ ๆ
export const CreateEquipmentSchema = BaseEquipmentSchema.refine(
  (d) => repairPriceRule.isValid(d),
  repairPriceRefinement,
);

// PATCH: ทุกเขตข้อมูลเป็น optional + ปฏิเสธเขตข้อมูลส่วนเกิน + ห้ามส่ง {}
export const UpdateEquipmentSchema = BaseEquipmentSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    error: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine((d) => repairPriceRule.isValid(d), repairPriceRefinement);

export const QueryEquipmentsSchema = z.object({
  type: EquipmentTypeSchema.optional(),
  status: EquipmentStatusSchema.optional(),
  ...paginationShape,
});

export const SearchEquipmentsSchema = SearchSchema;

export type CreateEquipmentDto = z.infer<typeof CreateEquipmentSchema>;
export type UpdateEquipmentDto = z.infer<typeof UpdateEquipmentSchema>;
export type QueryEquipmentsDto = z.infer<typeof QueryEquipmentsSchema>;
export type SearchEquipmentsDto = z.infer<typeof SearchEquipmentsSchema>;
