import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from 'src/comman/schams/user.schema';
import { Role, RoleSchema } from 'src/comman/schams/role.schema';
import { AuditLog, AuditLogSchema } from 'src/comman/auditlog/schema/auditlog.schema';
import { Permission, PermissionSchema } from 'src/comman/schams/permission.schema';
import { AuditLogService } from 'src/comman/auditlog/auditlog.service';
import { NotificationService } from 'src/comman/notifications/notification.service';
import { EmailService } from 'src/comman/email/email.service';
import { Notification, NotificationSchema } from 'src/comman/notifications/schema/notification.schema';
import { Product, ProductSchema } from 'src/products/schemas/product.schema';
import { Billing, BillingSchema } from './schemas/billing.schema';
import { Customer, CustomerSchema } from './schemas/customer.schema';
import { Payment, PaymentSchema } from './schemas/payment.schema';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';
import { Order, OrderSchema } from './schemas/order.schema';


@Module({
    imports: [
        MongooseModule.forFeature([
            { name: User.name, schema: UserSchema },
            { name: Role.name, schema: RoleSchema },
            { name: AuditLog.name, schema: AuditLogSchema },
            { name: Permission.name, schema: PermissionSchema },
            { name: Notification.name, schema: NotificationSchema },
            { name: Product.name, schema: ProductSchema },
            { name: Billing.name, schema: BillingSchema },
            { name: Customer.name, schema: CustomerSchema },
            { name: Payment.name, schema: PaymentSchema },
            { name: Order.name, schema: OrderSchema },
        ]),
    ],
    controllers: [OrderController],
    providers: [OrderService, AuditLogService, NotificationService, EmailService ],
    exports: [OrderService],
})
export class OrderModule { }