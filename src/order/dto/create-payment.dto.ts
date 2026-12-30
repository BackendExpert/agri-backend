import {
    IsEnum,
    IsMongoId,
    IsNumber,
    IsOptional,
    IsString,
    Min,
} from 'class-validator';
import { PaymentMethod } from '../schemas/payment.schema';

export class CreatePaymentDto {

    @IsMongoId()
    billingId!: string;

    @IsNumber()
    @Min(0.01)
    amount!: number;

    @IsEnum(PaymentMethod)
    paymentMethod!: PaymentMethod;

    @IsOptional()
    @IsString()
    transactionReference?: string;

    @IsOptional()
    @IsString()
    notes?: string;
}
