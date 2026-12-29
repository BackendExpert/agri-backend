
import { IsEnum, IsOptional, IsString, MinLength } from "class-validator";
import { CategoryStatus } from "../schemas/category.schema";

export class UpdateCategoryDto {
    @IsOptional()
    @IsString()
    @MinLength(2)
    categoryName?: string;

    @IsOptional()
    @IsString()
    categoryCode?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsEnum(CategoryStatus)
    categoryStatus?: CategoryStatus;
}
