import 'dotenv/config';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DashboardModule } from './admin/dashboard/dashboard.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

const mongoDbUrl = process.env.MONGODB_URL;

if (!mongoDbUrl) {
  throw new Error('MONGODB_URL is not set');
}

@Module({
  imports: [
    DashboardModule,
    MongooseModule.forRoot(mongoDbUrl),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
