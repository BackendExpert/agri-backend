import {
    IsArray,
    IsEnum,
    IsMongoId,
    IsNumber,
    IsOptional,
    IsString,
    Min,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { OrderStatus } from '../schemas/order.schema';

export class UpdateOrderItemDto {

    @IsMongoId()
    productId!: string;

    @IsNumber()
    @Min(1)
    quantity!: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    discount?: number;
}

export class UpdateOrderDto {

    @IsOptional()
    @IsMongoId()
    customerId?: string;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => UpdateOrderItemDto)
    items?: UpdateOrderItemDto[];

    @IsOptional()
    @IsString()
    notes?: string;

    @IsOptional()
    @IsEnum(OrderStatus)
    orderStatus?: OrderStatus;

    @IsOptional()
    @IsString()
    customer_mobile_number?: string
}
