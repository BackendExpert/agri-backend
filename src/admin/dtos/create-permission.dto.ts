import { Type } from "class-transformer";
import {
    IsArray,
    IsEnum,
    IsNotEmpty,
    IsObject,
    IsOptional,
    IsString,
    ValidateNested,
} from "class-validator";
import {
    PermissionConditionType,
    PermissionConditionOperator,
    PermissionConditionLogic,
} from "src/comman/schams/permission.schema";

export class PermissionConditionDto {
    @IsEnum(PermissionConditionType)
    type!: PermissionConditionType;

    @IsString()
    @IsNotEmpty()
    field!: string;

    @IsEnum(PermissionConditionOperator)
    operator!: PermissionConditionOperator;

    @IsObject()
    value!: Record<string, any>;
}

export class PermissionConditionGroupDto {
    @IsOptional()
    @IsEnum(PermissionConditionLogic)
    logic?: PermissionConditionLogic;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => PermissionConditionDto)
    conditions!: PermissionConditionDto[];
}

export class CreatePermissionDto {
    @IsString()
    @IsNotEmpty()
    permission_source!: string;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => PermissionConditionGroupDto)
    conditions?: PermissionConditionGroupDto[];
}