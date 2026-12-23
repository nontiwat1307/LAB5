import { z } from 'zod';

/** ตรวจว่าวันที่ YYYY-MM-DD มีอยู่จริงในปฏิทิน (เช่น ปฏิเสธ 2026-02-31) */
function existsInCalendar(value: string): boolean {
  const [y, m, d] = value.split('-').map(Number);
  // Date.UTC ตีความปี 0-99 เป็น 1900-1999 จึงตั้งปีแยกเพื่อให้ปีสี่หลักถูกต้อง
  const dt = new Date(Date.UTC(2000, m - 1, d));
  dt.setUTCFullYear(y);
  return (
    dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d
  );
}

export const DateStringSchema = z
  .string({ error: 'วันที่ต้องอยู่ในรูปแบบ YYYY-MM-DD' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, {
    error: 'วันที่ต้องอยู่ในรูปแบบ YYYY-MM-DD',
    abort: true, // รูปแบบผิดแล้วไม่ต้องตรวจปฏิทินต่อ จะได้ไม่มี error ซ้ำซ้อน
  })
  .refine(existsInCalendar, 'ไม่มีวันที่นี้อยู่จริงในปฏิทิน');
