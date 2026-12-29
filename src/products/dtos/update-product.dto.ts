
import { IsBoolean, IsEnum, IsMongoId, IsNumber, IsOptional, IsString, Min } from "class-validator";
import { ProductStatus } from "../schemas/product.schema";

export class UpdateProductDto {
    @IsOptional()
    @IsString()
    productName?: string;

    @IsOptional()
    @IsString()
    productCode?: string;

    @IsOptional()
    @IsString()
    barcode?: string;

    @IsOptional()
    @IsMongoId()
    categoryId?: string;

    @IsOptional()
    @IsMongoId()
    brandId?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    purchasePrice?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    sellingPrice?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    wholesalePrice?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    stockQuantity?: number;

    @IsOptional()
    @IsString()
    unit?: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    taxRate?: number;

    @IsOptional()
    @IsBoolean()
    isTaxable?: boolean;

    @IsOptional()
    @IsEnum(ProductStatus)
    productStatus?: ProductStatus;
}
