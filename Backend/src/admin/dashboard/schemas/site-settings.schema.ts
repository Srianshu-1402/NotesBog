import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type SiteSettingsDocument = HydratedDocument<SiteSettings>;

@Schema({ _id: false, versionKey: false })
export class ContactDetails {
  @Prop({ required: true, trim: true })
  phone: string;

  @Prop({ required: true, trim: true })
  whatsApp: string;

  @Prop({ required: true, trim: true })
  email: string;
}

const ContactDetailsSchema = SchemaFactory.createForClass(ContactDetails);

@Schema({ timestamps: true, versionKey: false })
export class SiteSettings {
  @Prop({ required: true, unique: true, default: 'default' })
  key: string;

  @Prop({ required: true, trim: true, default: 'NotesBog Wholesale' })
  siteName: string;

  @Prop({ required: true, trim: true, default: 'Bulk stationery made simple' })
  heroTitle: string;

  @Prop({
    required: true,
    trim: true,
    default: 'Manage products, pricing, and business contact details from one place.',
  })
  heroDescription: string;

  @Prop({ type: ContactDetailsSchema, required: true })
  businessContact: ContactDetails;
}

export const SiteSettingsSchema = SchemaFactory.createForClass(SiteSettings);
