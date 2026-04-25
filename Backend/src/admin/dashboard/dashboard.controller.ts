import { Body, Controller, Get, Param, Post, Query, Res } from '@nestjs/common';
import { Response } from 'express';
import { DashboardService } from './dashboard.service';

@Controller('admin')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('dashboard')
  async getDashboard(@Query('message') message: string | undefined, @Res() res: Response) {
    const dashboardData = await this.dashboardService.getDashboardData(message);
    res.type('html').send(this.dashboardService.renderDashboard(dashboardData));
  }

  @Post('products')
  async createProduct(@Body() body: Record<string, string>, @Res() res: Response) {
    await this.dashboardService.createProduct(body);
    res.redirect('/admin/dashboard?message=Product%20created%20successfully');
  }

  @Post('products/:id')
  async updateProduct(
    @Param('id') id: string,
    @Body() body: Record<string, string>,
    @Res() res: Response,
  ) {
    await this.dashboardService.updateProduct(id, body);
    res.redirect('/admin/dashboard?message=Product%20updated%20successfully');
  }

  @Post('products/:id/delete')
  async deleteProduct(@Param('id') id: string, @Res() res: Response) {
    await this.dashboardService.deleteProduct(id);
    res.redirect('/admin/dashboard?message=Product%20deleted%20successfully');
  }

  @Post('settings')
  async updateSettings(@Body() body: Record<string, string>, @Res() res: Response) {
    await this.dashboardService.updateSettings(body);
    res.redirect('/admin/dashboard?message=Storefront%20content%20updated');
  }

  @Post('orders/:id/status')
  async updateOrderStatus(
    @Param('id') id: string,
    @Body('status') status: string,
    @Res() res: Response,
  ) {
    await this.dashboardService.updateOrderStatus(id, status);
    res.redirect('/admin/dashboard?message=Order%20status%20updated');
  }
}
