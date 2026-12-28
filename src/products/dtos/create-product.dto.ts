import { IsString } from "class-validator";

export class CreateProductDto {
    @IsString()
    product_name!: string
}