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
import { Product, ProductSchema } from './schemas/product.schema';
import { Brand, BrandSchema } from './schemas/brand.schema';
import { Category, CategorySchema } from './schemas/category.schema';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: User.name, schema: UserSchema },
            { name: Role.name, schema: RoleSchema },
            { name: AuditLog.name, schema: AuditLogSchema },
            { name: Permission.name, schema: PermissionSchema },
            { name: Notification.name, schema: NotificationSchema },
            { name: Product.name, schema: ProductSchema },
            { name: Brand.name, schema: BrandSchema },
            { name: Category.name, schema: CategorySchema },
        ]),
    ],
    controllers: [ProductController],
    providers: [ProductService, AuditLogService, NotificationService, EmailService ],
    exports: [ProductService],
})
export class ProductModule { }