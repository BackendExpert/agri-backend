
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ProductDocument = HydratedDocument<Product>;

export enum ProductStatus {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
    DISCONTINUED = 'DISCONTINUED',
}

@Schema({ timestamps: true, collection: 'products' })
export class Product {

    @Prop({ required: true, trim: true })
    productName!: string;

    @Prop({ required: true, unique: true, trim: true, uppercase: true })
    productCode!: string;

    @Prop({ unique: true, sparse: true, trim: true })
    barcode?: string;

    @Prop({ type: Types.ObjectId, ref: 'Category', required: true })
    categoryId!: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'Brand' })
    brandId?: Types.ObjectId;

    @Prop({ trim: true })
    description?: string;

    @Prop({ required: true, min: 0, default: 0 })
    purchasePrice!: number;

    @Prop({ required: true, min: 0 })
    sellingPrice!: number;

    @Prop({ min: 0, default: 0 })
    wholesalePrice!: number;

    @Prop({ min: 0, default: 0 })
    stockQuantity!: number;

    @Prop({ min: 0, default: 0 })
    minimumStockLevel!: number;

    @Prop({ min: 0, default: 0 })
    reorderLevel!: number;

    @Prop({ trim: true })
    unit?: string;

    @Prop({ min: 0, default: 0 })
    taxRate!: number;

    @Prop({ default: false })
    isTaxable!: boolean;

    @Prop({ required: true, enum: ProductStatus, default: ProductStatus.ACTIVE })
    productStatus!: ProductStatus;

    @Prop({ type: Types.ObjectId, ref: 'User' })
    createdBy?: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'User' })
    updatedBy?: Types.ObjectId;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

ProductSchema.index({ categoryId: 1 });
ProductSchema.index({ brandId: 1 });
ProductSchema.index({ productStatus: 1 });
ProductSchema.index({ productName: 1 });
ProductSchema.index({ barcode: 1 });
