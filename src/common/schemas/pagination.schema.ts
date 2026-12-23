import { z } from 'zod';

/** page / limit ของ Query String (ใช้ร่วมกันทุกทรัพยากร) */
export const paginationShape = {
  page: z.coerce
    .number({ error: 'page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป' })
    .int('page ต้องเป็นจำนวนเต็ม')
    .min(1, 'page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .default(1),
  limit: z.coerce
    .number({ error: 'limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 50' })
    .int('limit ต้องเป็นจำนวนเต็ม')
    .min(1, 'limit ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป')
    .max(50, 'limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 50')
    .default(10),
};
