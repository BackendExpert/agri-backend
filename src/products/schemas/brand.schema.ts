
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type BrandDocument = HydratedDocument<Brand>;

export enum BrandStatus {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
}

@Schema({ timestamps: true, collection: 'brands' })
export class Brand {

    @Prop({ required: true, trim: true })
    brandName!: string;

    @Prop({ required: true, unique: true, trim: true, uppercase: true })
    brandCode!: string;

    @Prop({ trim: true })
    description?: string;

    @Prop({ type: Types.ObjectId, ref: 'User' })
    createdBy?: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'User' })
    updatedBy?: Types.ObjectId;

    @Prop({ required: true, enum: BrandStatus, default: BrandStatus.ACTIVE })
    brandStatus!: BrandStatus;
}

export const BrandSchema = SchemaFactory.createForClass(Brand);

BrandSchema.index({ brandName: 1 });
BrandSchema.index({ brandStatus: 1 });
