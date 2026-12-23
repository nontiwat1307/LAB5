import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { assertMergedValid } from '../common/cross-field-rule.js';
import { Prisma, type Menu } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { noSpicyRule, type NoSpicyFields } from './schemas/menu.schema.js';
import type { CreateMenuDto, QueryMenusDto, UpdateMenuDto } from './schemas/menu.schema.js';

@Injectable()
export class MenusService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ category, shop, maxPrice, page, limit }: QueryMenusDto) {
    const where: Prisma.MenuWhereInput = {
      ...(category !== undefined && { category }),
      ...(shop !== undefined && { shop }),
      ...(maxPrice !== undefined && { price: { lte: maxPrice } }),
    };
    return this.prisma.$transaction(async (tx) => {
      const total = await tx.menu.count({ where });
      const totalPages = Math.ceil(total / limit);
      const data = page > totalPages ? [] : await tx.menu.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
      });
      return {
        data: data.map((menu) => this.toResponse(menu)),
        meta: { page, limit, total, totalPages },
      };
    });
  }

  // ค้นจากชื่ออาหารและชื่อร้าน (ไม่สนตัวพิมพ์เล็กใหญ่) ส่งคำค้นเป็นพารามิเตอร์ ไม่ต่อสตริงเข้า SQL
  async search(keyword: string) {
    const needle = keyword.toLowerCase();
    const rows = await this.prisma.$queryRaw<Menu[]>`
      SELECT id, name, shop, category, price, spicyLevel, sku, createdAt
      FROM menus
      WHERE LOCATE(
        CAST(${needle} AS BINARY),
        CAST(LOWER(CONCAT(name, ' ', shop)) AS BINARY)
      ) > 0
      ORDER BY id ASC
    `;
    return rows.map((menu) => this.toResponse(menu));
  }

  async findOne(id: number) {
    const menu = await this.prisma.menu.findUnique({ where: { id } });
    if (!menu) throw new NotFoundException(`ไม่พบเมนูรหัส ${id}`);
    return this.toResponse(menu);
  }

  async create(data: CreateMenuDto) {
    try {
      const menu = await this.prisma.menu.create({ data });
      return this.toResponse(menu);
    } catch (error) {
      throw this.toHttpError(error);
    }
  }

  // PATCH ส่งมาบางเขตข้อมูล จึงต้องตรวจกฎข้ามเขตข้อมูลกับแถวเดิมในฐานข้อมูลด้วย
  async update(id: number, changes: UpdateMenuDto) {
    const current = await this.prisma.menu.findUnique({ where: { id } });
    if (!current) throw new NotFoundException(`ไม่พบเมนูรหัส ${id}`);
    assertMergedValid<NoSpicyFields>(noSpicyRule, current, changes);
    try {
      const menu = await this.prisma.menu.update({ where: { id }, data: changes });
      return this.toResponse(menu);
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.menu.delete({ where: { id } });
    } catch (error) {
      throw this.toHttpError(error, id);
    }
  }

  // Prisma คืนราคาเป็น Decimal แต่สัญญาของ API (ใบงานที่ 2-3) คือ JSON number
  private toResponse(menu: Menu) {
    return { ...menu, price: Number(menu.price) };
  }

  // แปลงรหัสข้อผิดพลาดของ Prisma เป็นคำตอบตามรูปแบบของรายวิชา
  private toHttpError(error: unknown, id?: number): unknown {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
      return error;
    }

    if (error.code === 'P2025' && id !== undefined) {
      return new NotFoundException(`ไม่พบเมนูรหัส ${id}`);
    }

    // sku เป็นคอลัมน์เดียวที่มี Unique Constraint นอกจาก id จึงระบุชื่อเขตข้อมูลได้ตรง ๆ
    if (error.code === 'P2002') {
      return new ConflictException({
        statusCode: 409,
        message: 'ข้อมูลซ้ำกับรายการที่มีอยู่แล้ว',
        errors: [{ field: 'sku', message: 'รหัสเมนู (sku) นี้ถูกใช้ไปแล้ว' }],
      });
    }

    if (error.code === 'P2000') {
      const details = error.meta?.driverAdapterError as {
        cause?: { column?: string };
      } | undefined;
      const column = details?.cause?.column ?? error.meta?.column_name;
      return new BadRequestException({
        statusCode: 400,
        message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
        errors: [{
          field: typeof column === 'string' ? column : 'body',
          message: 'ข้อความยาวเกินขนาดที่ฐานข้อมูลรับได้',
        }],
      });
    }

    return error;
  }
}
