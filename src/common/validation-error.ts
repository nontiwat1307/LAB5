import { BadRequestException } from '@nestjs/common';

export type FieldError = { field: string; message: string };

/**
 * สร้าง 400 รูปแบบมาตรฐานของรายวิชา: statusCode + message + errors[]
 * ใช้ร่วมกันระหว่าง ZodValidationPipe และการตรวจกฎข้ามเขตข้อมูลใน Service
 */
export function validationException(errors: FieldError[]): BadRequestException {
  return new BadRequestException({
    statusCode: 400,
    message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
    errors,
  });
}
