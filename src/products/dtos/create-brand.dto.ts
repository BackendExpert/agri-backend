import { IsOptional, IsString } from "class-validator";

export class CreateBrandDto {
    @IsString()
    brandName!: string

    @IsString()
    brandCode!: string

    @IsString()
    @IsOptional()
    description?: string
}