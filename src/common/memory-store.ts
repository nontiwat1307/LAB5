import { NotFoundException } from '@nestjs/common';

/** คลังข้อมูลในหน่วยความจำ: เริ่มจากข้อมูลตั้งต้น 10 รายการ รีสตาร์ทแล้วกลับเป็นชุดเดิม */
export abstract class MemoryStore<T extends { id: number }> {
  protected items: T[];
  private nextId: number;

  constructor(seed: readonly T[], private readonly label: string) {
    this.items = seed.map((item) => ({ ...item }));
    this.nextId = Math.max(...seed.map((item) => item.id)) + 1;
  }

  findOne(id: number): T {
    const item = this.items.find((i) => i.id === id);
    if (!item) {
      throw new NotFoundException(`ไม่พบ${this.label}รหัส ${id}`);
    }
    return item;
  }

  create(input: Omit<T, 'id'>): T {
    // วาง id ไว้หลัง input เพื่อให้ id ที่ระบบกำหนดชนะเสมอ (กัน Mass Assignment อีกชั้น)
    const item = { ...input, id: this.nextId++ } as unknown as T;
    this.items.push(item);
    return item;
  }

  update(id: number, changes: Partial<Omit<T, 'id'>>): T {
    const item = this.findOne(id);
    Object.assign(item, changes);
    return item;
  }

  remove(id: number): void {
    const item = this.findOne(id);
    this.items.splice(this.items.indexOf(item), 1);
  }
}
