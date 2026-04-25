import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type OrderDocument = HydratedDocument<Order>;

@Schema({ _id: false, versionKey: false })
export class OrderItem {
  @Prop({ required: true, trim: true })
  sku: string;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ required: true, min: 1 })
  quantity: number;
}

const OrderItemSchema = SchemaFactory.createForClass(OrderItem);

@Schema({ _id: false, versionKey: false })
export class CustomerDetails {
  @Prop({ trim: true, default: '' })
  name: string;

  @Prop({ trim: true, default: '' })
  company: string;

  @Prop({ trim: true, default: '' })
  phone: string;

  @Prop({ trim: true, default: '' })
  email: string;

  @Prop({ trim: true, default: '' })
  notes: string;
}

const CustomerDetailsSchema = SchemaFactory.createForClass(CustomerDetails);

@Schema({ timestamps: true, versionKey: false })
export class Order {
  @Prop({ required: true, unique: true, trim: true })
  orderId: string;

  @Prop({ type: CustomerDetailsSchema, required: true })
  customer: CustomerDetails;

  @Prop({ type: [OrderItemSchema], default: [] })
  items: OrderItem[];

  @Prop({ required: true, min: 0 })
  totalItems: number;

  @Prop({ required: true, min: 0 })
  totalAmount: number;

  @Prop({
    required: true,
    enum: ['pending', 'contacted', 'fulfilled'],
    default: 'pending',
  })
  status: 'pending' | 'contacted' | 'fulfilled';
}

export const OrderSchema = SchemaFactory.createForClass(Order);
