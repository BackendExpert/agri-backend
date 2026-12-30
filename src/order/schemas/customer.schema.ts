
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CustomerDocument = HydratedDocument<Customer>;

export enum CustomerStatus {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
}

@Schema({ timestamps: true, collection: 'customers' })
export class Customer {

    @Prop({ required: true, trim: true })
    customerName!: string;

    @Prop({ required: true, unique: true, trim: true })
    mobileNumber!: string;

    @Prop({ required: true, enum: CustomerStatus, default: CustomerStatus.ACTIVE })
    customerStatus!: CustomerStatus;

    @Prop({ type: Types.ObjectId, ref: 'User' })
    createdBy?: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'User' })
    updatedBy?: Types.ObjectId;
}

export const CustomerSchema = SchemaFactory.createForClass(Customer);

CustomerSchema.index({ customerName: 1 });
CustomerSchema.index({ customerStatus: 1 });
