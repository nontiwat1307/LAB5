import { Controller, Delete, Get, HttpCode, Param } from '@nestjs/common';
import { RestaurantsService } from './restaurants.service.js';
import { RestaurantIdParamSchema, type RestaurantIdParamDto } from './restaurant.schema.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';

@Controller({ path: 'provinces', version: '1' })
export class ProvincesController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get('summary')
  summary() {
    return this.restaurantsService.provincesSummary();
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param(new ZodValidationPipe(RestaurantIdParamSchema)) { id }: RestaurantIdParamDto) {
    return this.restaurantsService.removeProvince(id);
  }
}
