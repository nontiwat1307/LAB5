import { Injectable } from '@nestjs/common';
import { assertMergedValid } from '../common/cross-field-rule.js';
import { MemoryStore } from '../common/memory-store.js';
import { paginate } from '../common/paginate.js';
import { Booking, bookings } from './bookings.data.js';
import { endTimeRule } from './schemas/booking.schema.js';

@Injectable()
export class BookingsService extends MemoryStore<Booking> {
  constructor() {
    super(bookings, 'การจอง');
  }

  findAll(filter: { room?: Booking['room']; date?: string }, page: number, limit: number) {
    const filtered = this.items.filter(
      (b) =>
        (filter.room === undefined || b.room === filter.room) &&
        (filter.date === undefined || b.date === filter.date),
    );
    return paginate(filtered, page, limit);
  }

  // ค้นจากชื่อผู้จอง
  search(keyword: string) {
    const k = keyword.toLowerCase();
    return this.items.filter((b) => b.bookedBy.toLowerCase().includes(k));
  }

  // PATCH ส่งมาบางเขตข้อมูล จึงต้องตรวจกฎข้ามเขตข้อมูลกับข้อมูลเดิมที่เก็บไว้ด้วย
  override update(id: number, changes: Partial<Omit<Booking, 'id'>>): Booking {
    assertMergedValid(endTimeRule, this.findOne(id), changes);
    return super.update(id, changes);
  }
}
