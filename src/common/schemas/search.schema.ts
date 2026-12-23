import { z } from 'zod';

/** GET /search?q= : ต้องมี q และไม่ว่างหลัง trim() */
export const SearchSchema = z.object({
  q: z
    .string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim()
    .min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type SearchDto = z.infer<typeof SearchSchema>;
