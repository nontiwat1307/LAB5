import { validationException } from './validation-error.js';

/**
 * กฎข้ามเขตข้อมูล (cross-field) ที่ประกาศครั้งเดียว ใช้ได้ 2 ที่
 *  1) .refine() ใน Zod Schema  -> ตรวจข้อมูลที่ส่งมาในคำขอ
 *  2) assertMergedValid() ใน Service -> ตรวจ "ผลลัพธ์หลังรวมกับข้อมูลเดิม" ของ PATCH
 *     (เช่น PATCH { status: 'repair' } อย่างเดียว ต้องดูราคาเดิมที่เก็บไว้ด้วย)
 */
export interface CrossFieldRule<T> {
  /** เขตข้อมูลที่เกี่ยวข้องกับกฎ */
  fields: readonly (keyof T)[];
  /** ชื่อเขตข้อมูลที่จะแสดงใน errors[].field */
  errorField: string;
  message: string;
  isValid(data: Partial<T>): boolean;
}

export function assertMergedValid<T extends object>(
  rule: CrossFieldRule<T>,
  current: T,
  changes: Partial<T>,
): void {
  const touched = rule.fields.some((f) => f in changes);
  if (touched && !rule.isValid({ ...current, ...changes })) {
    throw validationException([{ field: rule.errorField, message: rule.message }]);
  }
}
