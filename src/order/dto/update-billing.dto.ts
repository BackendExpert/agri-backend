import { IsEnum, IsMongoId, IsNumber, IsOptional, IsString, Min } from "class-validator";
import { BillingStatus } from "../schemas/billing.schema";

export class UpdateBillingDto {
    @IsOptional()
    @IsString()
    invoiceNumber?: string;

    @IsOptional()
    @IsMongoId()
    orderId?: string;

    @IsOptional()
    @IsMongoId()
    customerId?: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    subtotal?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    discount?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    taxAmount?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    totalAmount?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    paidAmount?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    balanceAmount?: number;

    @IsOptional()
    @IsEnum(BillingStatus)
    billingStatus?: BillingStatus;
}