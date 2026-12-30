
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PaymentDocument = HydratedDocument<Payment>;

export enum PaymentMethod {
    CASH = 'CASH',
    CARD = 'CARD',
    BANK_TRANSFER = 'BANK_TRANSFER',
    MOBILE_PAYMENT = 'MOBILE_PAYMENT',
    OTHER = 'OTHER',
}

export enum PaymentStatus {
    COMPLETED = 'COMPLETED',
    FAILED = 'FAILED',
    REFUNDED = 'REFUNDED',
}

@Schema({ timestamps: true, collection: 'payments' })
export class Payment {

    @Prop({ required: true, unique: true, trim: true, uppercase: true })
    paymentNumber!: string;

    @Prop({ type: Types.ObjectId, ref: 'Billing', required: true })
    billingId!: Types.ObjectId;

    @Prop({ required: true, min: 0.01 })
    amount!: number;

    @Prop({ required: true, enum: PaymentMethod })
    paymentMethod!: PaymentMethod;

    @Prop({ required: true, enum: PaymentStatus, default: PaymentStatus.COMPLETED })
    paymentStatus!: PaymentStatus;

    @Prop({ trim: true })
    transactionReference?: string;

    @Prop({ trim: true })
    notes?: string;

    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    createdBy!: Types.ObjectId;
}

export const PaymentSchema = SchemaFactory.createForClass(Payment);

PaymentSchema.index({ billingId: 1 });
PaymentSchema.index({ paymentStatus: 1 });
PaymentSchema.index({ createdAt: -1 });
