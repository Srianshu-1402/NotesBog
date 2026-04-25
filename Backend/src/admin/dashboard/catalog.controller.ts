import { Body, Controller, Get, Post } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller('api')
export class CatalogController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('products')
  async getProducts() {
    const { products, categories } = await this.dashboardService.getCatalog();
    return { products, categories };
  }

  @Get('settings')
  async getSettings() {
    const { settings } = await this.dashboardService.getCatalog();
    return settings;
  }

  @Post('orders')
  async createOrder(@Body() body: Record<string, unknown>) {
    return this.dashboardService.createOrder(body);
  }
}
