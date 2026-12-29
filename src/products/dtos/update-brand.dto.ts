
import { IsEnum, IsOptional, IsString } from "class-validator";
import { BrandStatus } from "../schemas/brand.schema";

export class UpdateBrandDto {

    @IsString()
    @IsOptional()
    brandName?: string;

    @IsString()
    @IsOptional()
    brandCode?: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsEnum(BrandStatus)
    @IsOptional()
    brandStatus?: BrandStatus;
}
