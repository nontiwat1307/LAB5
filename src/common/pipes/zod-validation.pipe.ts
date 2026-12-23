import { PipeTransform, Injectable } from '@nestjs/common';
import { ZodType } from 'zod';
import { validationException } from '../validation-error.js';

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodType) {}

  transform(value: unknown) {
    const result = this.schema.safeParse(value);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.length > 0 ? issue.path.join('.') : 'body',
        message: issue.message,
      }));
      throw validationException(errors);
    }

    // คืนค่าที่ผ่านการแปลงชนิด (coerce) และตัดเขตข้อมูลส่วนเกินแล้ว
    return result.data;
  }
}
