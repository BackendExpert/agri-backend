
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type OrderDocument = HydratedDocument<Order>;

export enum OrderStatus {
    PENDING = 'PENDING',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED',
}

@Schema({ _id: false })
export class OrderItem {

    @Prop({ type: Types.ObjectId, ref: 'Product', required: true })
    productId!: Types.ObjectId;

    @Prop({ required: true, trim: true })
    productName!: string;

    @Prop({ required: true, trim: true })
    productCode!: string;

    @Prop({ required: true, min: 1 })
    quantity!: number;

    @Prop({ required: true, min: 0 })
    unitPrice!: number;

    @Prop({ min: 0, default: 0 })
    discount!: number;

    @Prop({ min: 0, default: 0 })
    taxRate!: number;

    @Prop({ min: 0, default: 0 })
    taxAmount!: number;

    @Prop({ required: true, min: 0 })
    subtotal!: number;

    @Prop({ required: true, min: 0 })
    total!: number;
}

export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);

@Schema({ timestamps: true, collection: 'orders' })
export class Order {

    @Prop({ required: true, unique: true, trim: true, uppercase: true })
    orderNumber!: string;

    @Prop({ type: Types.ObjectId, ref: 'Customer', default: null })
    customerId?: Types.ObjectId;

    @Prop({ type: [OrderItemSchema], required: true })
    items!: OrderItem[];

    @Prop({ required: true, min: 0 })
    subtotal!: number;

    @Prop({ min: 0, default: 0 })
    discount!: number;

    @Prop({ min: 0, default: 0 })
    taxAmount!: number;

    @Prop({ required: true, min: 0 })
    totalAmount!: number;

    @Prop({ required: true, enum: OrderStatus, default: OrderStatus.PENDING })
    orderStatus!: OrderStatus;

    @Prop({ trim: true })
    notes?: string;

    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    createdBy!: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'User' })
    updatedBy?: Types.ObjectId;
}

export const OrderSchema = SchemaFactory.createForClass(Order);

OrderSchema.index({ customerId: 1 });
OrderSchema.index({ orderStatus: 1 });
OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ 'items.productId': 1 });
OrderSchema.index({ orderNumber: 1 });
