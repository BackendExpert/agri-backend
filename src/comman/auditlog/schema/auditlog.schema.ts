import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AuditLogDocument = HydratedDocument<AuditLog>;

export enum AuditlogTypes {
    AUTH = 'AUTH',
    NOTIFICATION = 'NOTIFICATION',
    PERMISSION = "PERMISSION",
    PRODUCT = "PRODUCT",
    ORDER = "ORDER",
    BILLING = "BILLING",
    PAYMENT = "PAYMENT",
}

export enum SubAuditlogTypes {
    AUTH_LOGIN = 'LOGIN',
    AUTH_LOGOUT = 'LOGOUT',
    AUTH_REGISTER = 'REGISTER',
    AUTH_PASSWORD_CHANGE = 'PASSWORD_CHANGE',
    AUTH_PASSWORD_RESET = 'PASSWORD_RESET',
    AUTH_TOKEN_REFRESH = 'TOKEN_REFRESH',
    AUTH_FAILED_LOGIN = 'FAILED_LOGIN',

    NOTIFICATION_CREATE = 'NOTIFICATION_CREATE',
    NOTIFICATION_READ = 'NOTIFICATION_READ',

    CREATE_PERMISSION = "CREATE_PERMISSION",
    UPDATE_PERMISSION = "UPDATE_PERMISSION",
    ASSIGN_PERMISSION = "ASSIGN_PERMISSION",
    REMOVE_PERMISSION = "REMOVE_PERMISSION",

    CREATE_BRAND = "CREATE_BRAND",
    UPDATE_BRAND = "UPDATE_BRAND",
    CREATE_CATEGORY = "CREATE_CATEGORY",
    UPDATE_CATEGORY = "UPDATE_CATEGORY",
    CREATE_PRODUCT = "CREATE_PRODUCT",
    UPDATE_PRODUCT = "UPDATE_PRODUCT",

    CREATE_ORDER = "CREATE_ORDER",
    CANCEL_ORDER = "CANCEL_ORDER",

    CREATE_BILLING = "CREATE_BILLING",   
    UPDATE_BILLING = "UPDATE_BILLING", 

    CREATE_PAYMENT = "CREATE_PAYMENT",
}

@Schema({ timestamps: true, collection: 'auditlog' })
export class AuditLog {
    @Prop({ required: true, lowercase: true, trim: true })
    email!: string;

    @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
    user!: Types.ObjectId;

    @Prop({ required: true, enum: AuditlogTypes, default: AuditlogTypes.AUTH })
    auditlogtpyes!: AuditlogTypes;

    @Prop({ required: true, enum: SubAuditlogTypes })
    subAuditlogType!: SubAuditlogTypes;

    @Prop({ type: String })
    ipAddress?: string;

    @Prop({ type: String })
    userAgent?: string;

    @Prop({ type: String })
    description?: string;

    @Prop({ type: Date })
    createdAt?: Date;

    @Prop({ type: Date })
    updatedAt?: Date;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);