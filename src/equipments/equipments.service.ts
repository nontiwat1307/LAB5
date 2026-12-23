import { Injectable } from '@nestjs/common';
import { assertMergedValid } from '../common/cross-field-rule.js';
import { MemoryStore } from '../common/memory-store.js';
import { paginate } from '../common/paginate.js';
import { Equipment, equipments } from './equipments.data.js';
import { repairPriceRule } from './schemas/equipment.schema.js';

@Injectable()
export class EquipmentsService extends MemoryStore<Equipment> {
  constructor() {
    super(equipments, 'อุปกรณ์');
  }

  findAll(
    filter: { type?: Equipment['type']; status?: Equipment['status'] },
    page: number,
    limit: number,
  ) {
    const filtered = this.items.filter(
      (e) =>
        (filter.type === undefined || e.type === filter.type) &&
        (filter.status === undefined || e.status === filter.status),
    );
    return paginate(filtered, page, limit);
  }

  search(keyword: string) {
    const k = keyword.toLowerCase();
    return this.items.filter((e) => e.name.toLowerCase().includes(k));
  }

  // PATCH ส่งมาบางเขตข้อมูล จึงต้องตรวจกฎข้ามเขตข้อมูลกับข้อมูลเดิมที่เก็บไว้ด้วย
  override update(id: number, changes: Partial<Omit<Equipment, 'id'>>): Equipment {
    assertMergedValid(repairPriceRule, this.findOne(id), changes);
    return super.update(id, changes);
  }
}
