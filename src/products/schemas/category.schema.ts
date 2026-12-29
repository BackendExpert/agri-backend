
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type CategoryDocument = HydratedDocument<Category>;

export enum CategoryStatus {
    ACTIVE = 'ACTIVE',
    INACTIVE = 'INACTIVE',
}

@Schema({ timestamps: true, collection: 'categories' })
export class Category {

    @Prop({ required: true, trim: true })
    categoryName!: string;

    @Prop({ required: true, unique: true, trim: true, uppercase: true })
    categoryCode!: string;

    @Prop({ trim: true })
    description?: string;

    @Prop({ type: Types.ObjectId, ref: 'User' })
    createdBy?: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'User' })
    updatedBy?: Types.ObjectId;

    @Prop({ required: true, enum: CategoryStatus, default: CategoryStatus.ACTIVE })
    categoryStatus!: CategoryStatus;
}

export const CategorySchema = SchemaFactory.createForClass(Category);

CategorySchema.index({ categoryName: 1 });
CategorySchema.index({ categoryStatus: 1 });
