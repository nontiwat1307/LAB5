import { z } from 'zod';
import { CrossFieldRule } from '../../common/cross-field-rule.js';
import { DateStringSchema } from '../../common/schemas/date.schema.js';
import { paginationShape } from '../../common/schemas/pagination.schema.js';
import { SearchSchema } from '../../common/schemas/search.schema.js';
import { ROOMS, Booking } from '../bookings.data.js';

export const CLOSING_HOUR = 20;

export const RoomSchema = z.enum(ROOMS);

/** กฎข้ามเขตข้อมูล: เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน 20 นาฬิกา */
export const endTimeRule: CrossFieldRule<Booking> = {
  fields: ['startHour', 'hours'],
  errorField: 'hours',
  message: `เวลาสิ้นสุดการจอง (startHour + hours) ต้องไม่เกิน ${CLOSING_HOUR} นาฬิกา`,
  isValid: (d) =>
    d.startHour === undefined ||
    d.hours === undefined ||
    d.startHour + d.hours <= CLOSING_HOUR,
};

const bookingShape = {
  room: RoomSchema,
  bookedBy: z.string().trim()
    .min(1, 'ต้องระบุชื่อผู้จอง')
    .max(80, 'ชื่อผู้จองยาวเกิน 80 อักขระ'),
  date: DateStringSchema,
  startHour: z.number().int('startHour ต้องเป็นจำนวนเต็ม')
    .min(8, 'startHour ต้องตั้งแต่ 8 ขึ้นไป')
    .max(18, 'startHour ต้องไม่เกิน 18'),
  hours: z.number().int('hours ต้องเป็นจำนวนเต็ม')
    .min(1, 'hours ต้องตั้งแต่ 1 ขึ้นไป')
    .max(4, 'hours ต้องไม่เกิน 4'),
};

const BaseBookingSchema = z.object(bookingShape);

const endTimeRefinement = {
  error: endTimeRule.message,
  path: [endTimeRule.errorField],
};

export const CreateBookingSchema = BaseBookingSchema.refine(
  (d) => endTimeRule.isValid(d),
  endTimeRefinement,
);

export const UpdateBookingSchema = BaseBookingSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    error: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  })
  .refine((d) => endTimeRule.isValid(d), endTimeRefinement);

export const QueryBookingsSchema = z.object({
  room: RoomSchema.optional(),
  date: DateStringSchema.optional(),
  ...paginationShape,
});

export const SearchBookingsSchema = SearchSchema;

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;
export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;
export type QueryBookingsDto = z.infer<typeof QueryBookingsSchema>;
export type SearchBookingsDto = z.infer<typeof SearchBookingsSchema>;
