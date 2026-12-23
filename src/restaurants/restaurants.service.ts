import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { QueryRestaurantDto } from './restaurant.schema.js';

@Injectable()
export class RestaurantsService {
  constructor(private readonly prisma: PrismaService) {}

  private buildWhere({ province, foodType, q, michelinOnly, hasInstagram }: QueryRestaurantDto): Prisma.RestaurantWhereInput {
    return {
      ...(province ? { district: { province: { name: province } } } : {}),
      ...(foodType ? { foodTypes: { some: { foodType: { name: foodType } } } } : {}),
      ...(q ? { nameTh: { startsWith: q } } : {}),
      ...(michelinOnly ? { michelinAwards: { some: {} } } : {}),
      ...(hasInstagram ? { instagram: { not: null } } : {}),
    };
  }

  async findAll(query: QueryRestaurantDto) {
    const { page, limit } = query;
    const where = this.buildWhere(query);
    return this.prisma.$transaction(async (tx) => {
      const total = await tx.restaurant.count({ where });
      const totalPages = Math.ceil(total / limit);
      const data = page > totalPages ? [] : await tx.restaurant.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
        select: {
          id: true,
          nameTh: true,
          nameEn: true,
          district: { select: { name: true, province: { select: { name: true } } } },
          foodTypes: { select: { foodType: { select: { name: true } } } },
          _count: { select: { michelinAwards: true } },
        },
      });
      return {
        data: data.map((r) => ({
          id: r.id,
          nameTh: r.nameTh,
          nameEn: r.nameEn,
          district: r.district.name,
          province: r.district.province.name,
          foodTypes: r.foodTypes.map((f) => f.foodType.name),
          michelinCount: r._count.michelinAwards,
        })),
        meta: { page, limit, total, totalPages },
      };
    });
  }

  async findOne(id: number) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id },
      include: { district: { select: { name: true, province: { select: { name: true, region: { select: { name: true } } } } } } },
    });
    if (!restaurant) throw new NotFoundException(`ไม่พบร้านอาหารรหัส ${id}`);
    const { district, ...rest } = restaurant;
    return { ...rest, district: district.name, province: district.province.name, region: district.province.region.name };
  }

  async findByRegion(name: string, foodType?: string) {
    const where: Prisma.RestaurantWhereInput = {
      district: { province: { region: { name } } },
      ...(foodType ? { foodTypes: { some: { foodType: { name: foodType } } } } : {}),
    };
    const data = await this.prisma.restaurant.findMany({
      where, orderBy: { id: 'asc' },
      select: { id: true, nameTh: true, nameEn: true, district: { select: { name: true, province: { select: { name: true } } } }, foodTypes: { select: { foodType: { select: { name: true } } } } },
    });
    return { data: data.map((r) => ({ id: r.id, nameTh: r.nameTh, nameEn: r.nameEn, district: r.district.name, province: r.district.province.name, foodTypes: r.foodTypes.map((f) => f.foodType.name) })), meta: { total: data.length, region: name, foodType: foodType ?? null } };
  }

  async provincesSummary() {
    const provinces = await this.prisma.province.findMany({
      select: { id: true, name: true, region: { select: { name: true } }, districts: { select: { _count: { select: { restaurants: true } } } } },
    });
    const data = provinces.map((p) => ({ id: p.id, province: p.name, region: p.region.name, restaurantCount: p.districts.reduce((sum, d) => sum + d._count.restaurants, 0) }));
    data.sort((a, b) => b.restaurantCount - a.restaurantCount || a.province.localeCompare(b.province, 'th'));
    return { data };
  }

  async findMichelin() {
    const restaurants = await this.prisma.restaurant.findMany({
      where: { michelinAwards: { some: {} } },
      orderBy: { id: 'asc' },
      select: { id: true, tatPlaceId: true, nameTh: true, nameEn: true, michelinAwards: { select: { year: true, level: true }, orderBy: { year: 'asc' } }, district: { select: { name: true, province: { select: { name: true } } } } },
    });
    return { data: restaurants.map((r) => ({ id: r.id, tatPlaceId: r.tatPlaceId, nameTh: r.nameTh, nameEn: r.nameEn, district: r.district.name, province: r.district.province.name, awards: r.michelinAwards })), meta: { total: restaurants.length } };
  }

  async searchRaw(keyword: string) {
    return this.prisma.$queryRaw<{ id: number; nameTh: string }[]>`
      SELECT id, nameTh FROM restaurants
      WHERE LOCATE(CAST(${keyword} AS BINARY), CAST(nameTh AS BINARY)) > 0
      ORDER BY id ASC LIMIT 20
    `;
  }

  async searchOrm(keyword: string) {
    return this.prisma.restaurant.findMany({ where: { nameTh: { contains: keyword } }, select: { id: true, nameTh: true }, orderBy: { id: 'asc' }, take: 20 });
  }

  async removeProvince(id: number): Promise<void> {
    try {
      await this.prisma.province.delete({ where: { id } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new NotFoundException(`ไม่พบจังหวัดรหัส ${id}`);
      }
      throw this.toHttpError(error);
    }
  }

  // ใช้แปลง Foreign Key error เป็น HTTP 409 ตามข้อ 1.6
  toHttpError(error: unknown): unknown {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
      return new ConflictException({ statusCode: 409, message: 'ลบไม่ได้เพราะมีข้อมูลอื่นอ้างถึงอยู่', errors: [{ field: 'id', message: 'ยังมีข้อมูลในตารางอื่นอ้างถึงแถวนี้' }] });
    }
    return error;
  }
}
