import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CatalogController } from './catalog.controller';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Order, OrderSchema } from './schemas/order.schema';
import { Product, ProductSchema } from './schemas/product.schema';
import {
  SiteSettings,
  SiteSettingsSchema,
} from './schemas/site-settings.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: SiteSettings.name, schema: SiteSettingsSchema },
      { name: Order.name, schema: OrderSchema },
    ]),
  ],
  providers: [DashboardService],
  controllers: [DashboardController, CatalogController],
})
export class DashboardModule {}
