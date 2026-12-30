import {
    IsArray,
    IsMongoId,
    IsNumber,
    IsOptional,
    IsString,
    Min,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderItemDto {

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

export class CreateOrderDto {

    @IsOptional()
    @IsMongoId()
    customerId?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateOrderItemDto)
    items!: CreateOrderItemDto[];

    @IsOptional()
    @IsString()
    notes?: string;

    @IsOptional()
    @IsString()
    customer_mobile_number?: string
}
