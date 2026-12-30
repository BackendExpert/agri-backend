import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Role, RoleDocument } from "src/comman/schams/role.schema";
import { User, UserDocument } from "src/comman/schams/user.schema";
import { Product, ProductDocument, ProductStatus } from "src/products/schemas/product.schema";
import { Order, OrderDocument, OrderItem, OrderStatus } from "./schemas/order.schema";
import { Payment, PaymentDocument, PaymentStatus } from "./schemas/payment.schema";
import { Customer, CustomerDocument, CustomerStatus } from "./schemas/customer.schema";
import { Billing, BillingDocument, BillingStatus } from "./schemas/billing.schema";
import { EmailService } from "src/comman/email/email.service";
import { AuditLogService } from "src/comman/auditlog/auditlog.service";
import { NotificationService } from "src/comman/notifications/notification.service";
import { AuthenticatedUser } from "src/comman/interfaces/authenticated-user.interface";
import { CreateOrderDto } from "./dto/create-order.dto";
import { AuditlogTypes, SubAuditlogTypes } from "src/comman/auditlog/schema/auditlog.schema";
import { CreatePaymentDto } from "./dto/create-payment.dto";
import { UpdateBillingDto } from "./dto/update-billing.dto";

@Injectable()
export class OrderService {
    constructor(
        @InjectModel(User.name)
        private readonly userModel: Model<UserDocument>,

        @InjectModel(Role.name)
        private readonly roleModel: Model<RoleDocument>,

        @InjectModel(Product.name)
        private readonly productModel: Model<ProductDocument>,

        @InjectModel(Order.name)
        private readonly orderModel: Model<OrderDocument>,

        @InjectModel(Payment.name)
        private readonly paymentModel: Model<PaymentDocument>,

        @InjectModel(Customer.name)
        private readonly customerModel: Model<CustomerDocument>,

        @InjectModel(Billing.name)
        private readonly billingModel: Model<BillingDocument>,

        private readonly emailService: EmailService,
        private readonly auditlogService: AuditLogService,
        private readonly notificationService: NotificationService,
    ) { }

    async CreateOrder(
        user: AuthenticatedUser,
        dto: CreateOrderDto,
        ipAddress: string,
        userAgent: string | null
    ) {
        if (!dto.items || dto.items.length === 0) {
            throw new BadRequestException('Order must contain at least one product');
        }

        const check_customer = await this.customerModel.findOne({ mobileNumber: dto.customer_mobile_number })

        let customer_id = check_customer?._id;

        if (!check_customer && dto.customer_mobile_number) {
            const create_customer = await this.customerModel.create({
                customerName: dto.customer_mobile_number,
                mobileNumber: dto.customer_mobile_number,
                createdBy: user.id
            });

            customer_id = create_customer._id;
        }

        const items: OrderItem[] = [];
        let subtotal = 0;
        let totalDiscount = 0;
        let totalTax = 0;

        for (const item of dto.items) {
            const check_product = await this.productModel.findById(item.productId);

            if (!check_product) {
                throw new NotFoundException(`Product not found: ${item.productId}`);
            }

            if (check_product.productStatus !== ProductStatus.ACTIVE) {
                throw new BadRequestException(`${check_product.productName} is not available`);
            }

            if (check_product.stockQuantity < item.quantity) {
                throw new BadRequestException(`Insufficient stock for ${check_product.productName}`);
            }

            const item_subtotal = check_product.sellingPrice * item.quantity;
            const item_discount = item.discount || 0;

            if (item_discount > item_subtotal) {
                throw new BadRequestException(`Invalid discount for ${check_product.productName}`);
            }

            const taxable_amount = item_subtotal - item_discount;

            const tax_amount = check_product.isTaxable
                ? (taxable_amount * check_product.taxRate) / 100
                : 0;

            const item_total = taxable_amount + tax_amount;

            items.push({
                productId: check_product._id,
                productName: check_product.productName,
                productCode: check_product.productCode,
                quantity: item.quantity,
                unitPrice: check_product.sellingPrice,
                discount: item_discount,
                taxRate: check_product.isTaxable ? check_product.taxRate : 0,
                taxAmount: tax_amount,
                subtotal: item_subtotal,
                total: item_total
            });

            subtotal += item_subtotal;
            totalDiscount += item_discount;
            totalTax += tax_amount;
        }

        const totalAmount = subtotal - totalDiscount + totalTax;

        const create_order = await this.orderModel.create({
            orderNumber: `ORD-${Date.now()}`,
            ...(customer_id && { customerId: customer_id }),
            items,
            subtotal,
            discount: totalDiscount,
            taxAmount: totalTax,
            totalAmount,
            orderStatus: OrderStatus.PENDING,
            notes: dto.notes,
            createdBy: user.id
        });

        await this.auditlogService.create(
            user.id,
            AuditlogTypes.ORDER,
            SubAuditlogTypes.CREATE_ORDER,
            {
                ipAddress,
                userAgent: userAgent || undefined,
                description: `Created order ${create_order.orderNumber}`
            }
        );

        return {
            success: true,
            message: 'Order Created Successfully',
            data: create_order
        };
    }

    async CreateBilling(
        user: AuthenticatedUser,
        orderId: string,
        ipAddress: string,
        userAgent: string | null
    ) {
        const check_order = await this.orderModel.findById(orderId);

        if (!check_order) {
            throw new NotFoundException('Order not found');
        }

        if (check_order.orderStatus !== OrderStatus.PENDING) {
            throw new BadRequestException('Billing can only be created for pending orders');
        }

        const check_billing = await this.billingModel.findOne({
            orderId: check_order._id
        });

        if (check_billing) {
            throw new BadRequestException('Billing already exists for this order');
        }

        const create_billing = await this.billingModel.create({
            invoiceNumber: `INV-${Date.now()}`,
            orderId: check_order._id,
            ...(check_order.customerId && { customerId: check_order.customerId }),
            subtotal: check_order.subtotal,
            discount: check_order.discount,
            taxAmount: check_order.taxAmount,
            totalAmount: check_order.totalAmount,
            paidAmount: 0,
            balanceAmount: check_order.totalAmount,
            billingStatus: BillingStatus.UNPAID,
            createdBy: user.id
        });

        await this.auditlogService.create(
            user.id,
            AuditlogTypes.BILLING,
            SubAuditlogTypes.CREATE_BILLING,
            {
                ipAddress,
                userAgent: userAgent || undefined,
                description: `Created invoice ${create_billing.invoiceNumber}`
            }
        );

        return {
            success: true,
            message: 'Billing Created Successfully',
            data: create_billing
        };
    }

    async CreatePayment(
        user: AuthenticatedUser,
        dto: CreatePaymentDto,
        ipAddress: string,
        userAgent: string | null
    ) {
        const check_billing = await this.billingModel.findById(dto.billingId);

        if (!check_billing) {
            throw new NotFoundException('Billing not found');
        }

        if (
            check_billing.billingStatus === BillingStatus.CANCELLED ||
            check_billing.billingStatus === BillingStatus.REFUNDED ||
            check_billing.billingStatus === BillingStatus.PAID
        ) {
            throw new BadRequestException('Payment cannot be processed for this billing');
        }

        if (dto.amount <= 0) {
            throw new BadRequestException('Payment amount must be greater than zero');
        }

        if (dto.amount > check_billing.balanceAmount) {
            throw new BadRequestException('Payment amount cannot exceed the remaining balance');
        }

        const create_payment = await this.paymentModel.create({
            paymentNumber: `PAY-${Date.now()}`,
            billingId: check_billing._id,
            amount: dto.amount,
            paymentMethod: dto.paymentMethod,
            paymentStatus: PaymentStatus.COMPLETED,
            transactionReference: dto.transactionReference,
            notes: dto.notes,
            createdBy: user.id
        });

        const paidAmount = check_billing.paidAmount + dto.amount;
        const balanceAmount = check_billing.totalAmount - paidAmount;

        const billingStatus = balanceAmount === 0
            ? BillingStatus.PAID
            : BillingStatus.PARTIALLY_PAID;

        await this.billingModel.findByIdAndUpdate(check_billing._id, {
            paidAmount,
            balanceAmount,
            billingStatus,
            updatedBy: user.id
        });

        if (balanceAmount === 0) {
            await this.orderModel.findByIdAndUpdate(check_billing.orderId, {
                orderStatus: OrderStatus.COMPLETED,
                updatedBy: user.id
            });
        }

        await this.auditlogService.create(
            user.id,
            AuditlogTypes.PAYMENT,
            SubAuditlogTypes.CREATE_PAYMENT,
            {
                ipAddress,
                userAgent: userAgent || undefined,
                description: `Created payment ${create_payment.paymentNumber}`
            }
        );

        return {
            success: true,
            message: 'Payment Created Successfully',
            data: create_payment
        };
    }

    async UpdateBilling(
        user: AuthenticatedUser,
        billingId: string,
        dto: UpdateBillingDto,
        ipAddress: string,
        userAgent: string | null
    ) {
        const check_billing = await this.billingModel.findById(billingId);

        if (!check_billing) {
            throw new NotFoundException('Billing not found');
        }

        if (
            check_billing.billingStatus === BillingStatus.CANCELLED ||
            check_billing.billingStatus === BillingStatus.REFUNDED
        ) {
            throw new BadRequestException('Cancelled or refunded billing cannot be updated');
        }

        if (dto.orderId) {
            const check_order = await this.orderModel.findById(dto.orderId);

            if (!check_order) {
                throw new NotFoundException('Order not found');
            }

            const existing_billing = await this.billingModel.findOne({
                orderId: dto.orderId,
                _id: { $ne: billingId }
            });

            if (existing_billing) {
                throw new BadRequestException('Billing already exists for this order');
            }
        }

        const subtotal = dto.subtotal ?? check_billing.subtotal;
        const discount = dto.discount ?? check_billing.discount;
        const taxAmount = dto.taxAmount ?? check_billing.taxAmount;
        const totalAmount = dto.totalAmount ?? (subtotal - discount + taxAmount);
        const paidAmount = check_billing.paidAmount;

        if (discount > subtotal) {
            throw new BadRequestException('Discount cannot exceed subtotal');
        }

        if (totalAmount < paidAmount) {
            throw new BadRequestException('Total amount cannot be less than the amount already paid');
        }

        const balanceAmount = totalAmount - paidAmount;

        // let billingStatus = check_billing.billingStatus;
        let billingStatus: BillingStatus = check_billing.billingStatus as BillingStatus;

        if (dto.billingStatus) {
            billingStatus = dto.billingStatus;
        } else if (balanceAmount === 0) {
            billingStatus = BillingStatus.PAID;
        } else if (paidAmount > 0) {
            billingStatus = BillingStatus.PARTIALLY_PAID;
        } else {
            billingStatus = BillingStatus.UNPAID;
        }

        if (billingStatus === BillingStatus.PAID && balanceAmount > 0) {
            throw new BadRequestException('Cannot mark billing as paid while balance remains');
        }

        if (billingStatus === BillingStatus.UNPAID && paidAmount > 0) {
            throw new BadRequestException('Cannot mark billing as unpaid while payments exist');
        }

        const update_billing = await this.billingModel.findByIdAndUpdate(
            billingId,
            {
                ...(dto.invoiceNumber !== undefined && { invoiceNumber: dto.invoiceNumber }),
                ...(dto.orderId !== undefined && { orderId: dto.orderId }),
                ...(dto.customerId !== undefined && { customerId: dto.customerId }),
                subtotal,
                discount,
                taxAmount,
                totalAmount,
                paidAmount,
                balanceAmount,
                billingStatus,
                updatedBy: user.id
            },
            { new: true, runValidators: true }
        );

        if (!update_billing) {
            throw new NotFoundException('Billing not found');
        }

        await this.auditlogService.create(
            user.id,
            AuditlogTypes.BILLING,
            SubAuditlogTypes.UPDATE_BILLING,
            {
                ipAddress,
                userAgent: userAgent || undefined,
                description: `Updated invoice ${update_billing.invoiceNumber}`
            }
        );

        return {
            success: true,
            message: 'Billing Updated Successfully',
            data: update_billing
        }
    }

    async CancelOrder(
        user: AuthenticatedUser,
        orderId: string,
        ipAddress: string,
        userAgent: string | null
    ) {
        const check_order = await this.orderModel.findById(orderId);

        if (!check_order) {
            throw new NotFoundException('Order not found');
        }

        if (check_order.orderStatus === OrderStatus.CANCELLED) {
            throw new BadRequestException('Order is already cancelled');
        }

        if (check_order.orderStatus === OrderStatus.COMPLETED) {
            throw new BadRequestException('Completed orders cannot be cancelled');
        }

        const check_billing = await this.billingModel.findOne({
            orderId: check_order._id
        });

        if (check_billing) {
            if (check_billing.paidAmount > 0) {
                throw new BadRequestException('Order cannot be cancelled because payment has already been received');
            }

            if (
                check_billing.billingStatus === BillingStatus.PAID ||
                check_billing.billingStatus === BillingStatus.PARTIALLY_PAID
            ) {
                throw new BadRequestException('Paid or partially paid billing cannot be cancelled');
            }

            await this.billingModel.findByIdAndUpdate(
                check_billing._id,
                {
                    billingStatus: BillingStatus.CANCELLED,
                    updatedBy: user.id
                },
                { new: true }
            );
        }

        const cancel_order = await this.orderModel.findByIdAndUpdate(
            orderId,
            {
                orderStatus: OrderStatus.CANCELLED,
                updatedBy: user.id
            },
            { new: true }
        );

        if (!cancel_order) {
            throw new NotFoundException('Order not found');
        }

        await this.auditlogService.create(
            user.id,
            AuditlogTypes.ORDER,
            SubAuditlogTypes.CANCEL_ORDER,
            {
                ipAddress,
                userAgent: userAgent || undefined,
                description: `Cancelled order ${cancel_order.orderNumber}`
            }
        );

        return {
            success: true,
            message: 'Order Cancelled Successfully',
            data: cancel_order
        };
    }

    async GetOrderById(
        orderId: string
    ) {
        const order = await this.orderModel.findById(orderId).populate('customerId').populate('createdBy').populate('items.productId');

        if (!order) {
            throw new NotFoundException("The Order Cannot be found")
        }

        return {
            success: true,
            message: "The Order Fetched Success",
            result: order
        }
    }

    async GetAllOrders() {
        const orders = await this.orderModel.find().populate('customerId').populate('createdBy').populate('items.productId');

        return {
            success: true,
            message: "The Orders Fetched Success",
            result: orders
        }
    }

    async getBillbyID(
        billingID: string
    ) {
        const bill = await this.billingModel.findById(billingID).populate('orderId').populate('customerId').populate('createdBy')

        if (!bill) {
            throw new NotFoundException("The Bill cannot be found")
        }

        return {
            success: true,
            message: "The Bill Fetched Success",
            result: bill
        }
    }

    async getBills() {
        const bills = await this.billingModel.find().populate('orderId').populate('customerId').populate('createdBy')

        return {
            success: true,
            message: "The Bills Fetched Success",
            result: bills
        }
    }

    async getPaymentByID(
        paymentID: string
    ) {
        const payment = await this.paymentModel.findById(paymentID).populate('billingId').populate('createdBy')

        if (!payment) {
            throw new NotFoundException("The Payment Recode Cannot be found")
        }

        return {
            success: true,
            message: "The Payment Recode Fetched Success",
            result: payment
        }
    }

    async getPaymentRecodes() {
        const paymentrecodes = await this.paymentModel.find().populate('billingId').populate('createdBy')

        return {
            success: true,
            message: "The Payment Recodes Fetched Success",
            result: paymentrecodes
        }
    }
}