
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type BillingDocument = HydratedDocument<Billing>;

export enum BillingStatus {
    UNPAID = 'UNPAID',
    PARTIALLY_PAID = 'PARTIALLY_PAID',
    PAID = 'PAID',
    CANCELLED = 'CANCELLED',
    REFUNDED = 'REFUNDED',
}

@Schema({ timestamps: true, collection: 'billings' })
export class Billing {

    @Prop({ required: true, unique: true, trim: true, uppercase: true })
    invoiceNumber!: string;

    @Prop({ type: Types.ObjectId, ref: 'Order', required: true, unique: true })
    orderId!: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'Customer', default: null })
    customerId?: Types.ObjectId;

    @Prop({ required: true, min: 0 })
    subtotal!: number;

    @Prop({ min: 0, default: 0 })
    discount!: number;

    @Prop({ min: 0, default: 0 })
    taxAmount!: number;

    @Prop({ required: true, min: 0 })
    totalAmount!: number;

    @Prop({ required: true, min: 0, default: 0 })
    paidAmount!: number;

    @Prop({ required: true, min: 0, default: 0 })
    balanceAmount!: number;

    @Prop({ required: true, enum: BillingStatus, default: BillingStatus.UNPAID })
    billingStatus!: BillingStatus;

    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    createdBy!: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'User' })
    updatedBy?: Types.ObjectId;
}

export const BillingSchema = SchemaFactory.createForClass(Billing);

BillingSchema.index({ customerId: 1 });
BillingSchema.index({ billingStatus: 1 });
BillingSchema.index({ createdAt: -1 });
