import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { DashboardService } from './dashboard.service';
import { Order } from './schemas/order.schema';
import { Product } from './schemas/product.schema';
import { SiteSettings } from './schemas/site-settings.schema';

describe('DashboardService', () => {
  let service: DashboardService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        {
          provide: getModelToken(Product.name),
          useValue: {},
        },
        {
          provide: getModelToken(SiteSettings.name),
          useValue: {},
        },
        {
          provide: getModelToken(Order.name),
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
