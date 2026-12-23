import {
  Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query,
} from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { MenusService } from './menus.service.js';
import {
  CreateMenuSchema,
  MenuIdSchema,
  QueryMenusSchema,
  SearchMenusSchema,
  UpdateMenuSchema,
  type CreateMenuDto,
  type MenuIdDto,
  type QueryMenusDto,
  type SearchMenusDto,
  type UpdateMenuDto,
} from './schemas/menu.schema.js';

@Controller({ path: 'menus', version: '1' })
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get()
  findAll(@Query(new ZodValidationPipe(QueryMenusSchema)) query: QueryMenusDto) {
    return this.menusService.findAll(query);
  }

  // เส้นทางคงที่ต้องอยู่ก่อน :id เสมอ
  @Get('search')
  async search(
    @Query(new ZodValidationPipe(SearchMenusSchema)) { q }: SearchMenusDto,
  ) {
    return { data: await this.menusService.search(q) };
  }

  @Get(':id')
  findOne(@Param(new ZodValidationPipe(MenuIdSchema)) { id }: MenuIdDto) {
    return this.menusService.findOne(id);
  }

  @Post()
  create(@Body(new ZodValidationPipe(CreateMenuSchema)) dto: CreateMenuDto) {
    return this.menusService.create(dto);
  }

  @Patch(':id')
  update(
    @Param(new ZodValidationPipe(MenuIdSchema)) { id }: MenuIdDto,
    @Body(new ZodValidationPipe(UpdateMenuSchema)) dto: UpdateMenuDto,
  ) {
    return this.menusService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @Param(new ZodValidationPipe(MenuIdSchema)) { id }: MenuIdDto,
  ): Promise<void> {
    await this.menusService.remove(id);
  }
}
