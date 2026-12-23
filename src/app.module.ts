import { Module } from '@nestjs/common';
import { BookingsModule } from './bookings/bookings.module.js';
import { EquipmentsModule } from './equipments/equipments.module.js';
import { MenusModule } from './menus/menus.module.js';
import { RestaurantsModule } from './restaurants/restaurants.module.js';

@Module({ imports: [EquipmentsModule, MenusModule, BookingsModule, RestaurantsModule] })
export class AppModule {}
