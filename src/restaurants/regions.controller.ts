import { Controller, Get, Param, Query } from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { RestaurantsService } from './restaurants.service.js';
import { RegionNameParamSchema, type RegionNameParamDto } from './restaurant.schema.js';

@Controller({ path: 'regions', version: '1' })
export class RegionsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get(':name/restaurants')
  findRestaurants(@Param(new ZodValidationPipe(RegionNameParamSchema)) { name }: RegionNameParamDto, @Query('foodType') foodType?: string) {
    return this.restaurantsService.findByRegion(name, foodType?.trim() || undefined);
  }
}
