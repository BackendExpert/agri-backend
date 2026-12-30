import {
    IsEnum,
    IsOptional,
    IsString,
} from 'class-validator';
import { PaymentStatus } from '../schemas/payment.schema';

export class UpdatePaymentDto {

    @IsOptional()
    @IsEnum(PaymentStatus)
    paymentStatus?: PaymentStatus;

    @IsOptional()
    @IsString()
    transactionReference?: string;

    @IsOptional()
    @IsString()
    notes?: string;
}
