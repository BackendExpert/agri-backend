import { Body, Controller, ForbiddenException, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { OrderService } from "./order.service";
import { JwtAuthGuard } from "src/comman/guards/jwt-auth.guard";
import { Permissions } from "src/comman/decorator/permission.decorator";
import { PermissionGuard } from "src/comman/guards/permission.guard";
import type { AuthenticatedUser } from "src/comman/interfaces/authenticated-user.interface";
import type { Request } from "express";
import { CurrentUser } from "src/comman/decorator/current-user.decorator";
import { CreateOrderDto } from "./dto/create-order.dto";
import { CreatePaymentDto } from "./dto/create-payment.dto";
import { UpdateBillingDto } from "./dto/update-billing.dto";
import { getClientIp } from "src/comman/utils/location.util";

@Controller('api/v1/order')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class OrderController {
    constructor(
        private readonly orderService: OrderService
    ) { }

    private checkSuperAdmin(request: Request) {
        const user = request.user as {
            role?: string;
        };

        if (!user) {
            throw new ForbiddenException('Authentication required');
        }

        if (user.role !== 'SUPER_ADMIN') {
            throw new ForbiddenException('Only SUPER_ADMIN can perform this action');
        }
    }

    @Post('create-order')
    @Permissions('create.order')
    async CreateOrder(
        @CurrentUser() user: AuthenticatedUser,
        @Body() dto: CreateOrderDto,
        @Req() request: Request,
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] || null;

        return this.orderService.CreateOrder(
            user,
            dto,
            ipAddress,
            userAgent
        );
    }

    @Post('create-billing/:orderId')
    @Permissions('create.billing')
    async CreateBilling(
        @CurrentUser() user: AuthenticatedUser,
        @Param('orderId') orderId: string,
        @Req() request: Request,
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] || null;

        return this.orderService.CreateBilling(
            user,
            orderId,
            ipAddress,
            userAgent
        );
    }

    @Post('create-payment')
    @Permissions('create.payment')
    async CreatePayment(
        @CurrentUser() user: AuthenticatedUser,
        @Body() dto: CreatePaymentDto,
        @Req() request: Request,
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] || null;

        return this.orderService.CreatePayment(
            user,
            dto,
            ipAddress,
            userAgent
        );
    }

    @Patch('update-billing/:billingId')
    @Permissions('update.billing')
    async UpdateBilling(
        @CurrentUser() user: AuthenticatedUser,
        @Param('billingId') billingId: string,
        @Body() dto: UpdateBillingDto,
        @Req() request: Request,
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] || null;

        return this.orderService.UpdateBilling(
            user,
            billingId,
            dto,
            ipAddress,
            userAgent
        );
    }

    @Post('cancel-order/:orderId')
    @Permissions('cancel.order')
    async CancelOrder(
        @CurrentUser() user: AuthenticatedUser,
        @Param('orderId') orderId: string,
        @Req() request: Request,
    ) {
        const ipAddress = getClientIp(request);
        const userAgent = request.headers['user-agent'] || null;

        return this.orderService.CancelOrder(
            user,
            orderId,
            ipAddress,
            userAgent
        );
    }

    @Get('get-order/:orderId')
    @Permissions('view.order')
    async GetOrderById(
        @Param('orderId') orderId: string
    ) {
        return this.orderService.GetOrderById(orderId);
    }

    @Get('get-orders')
    @Permissions('view.orders')
    async GetAllOrders() {
        return this.orderService.GetAllOrders();
    }

    @Get('get-billing/:billingId')
    @Permissions('view.billing')
    async getBillbyID(
        @Param('billingId') billingID: string
    ) {
        return this.orderService.getBillbyID(billingID);
    }

    @Get('get-billings')
    @Permissions('view.billings')
    async getBills() {
        return this.orderService.getBills();
    }

    @Get('get-payment/:paymentId')
    @Permissions('view.payment')
    async getPaymentByID(
        @Param('paymentId') paymentID: string
    ) {
        return this.orderService.getPaymentByID(paymentID);
    }

    @Get('get-payments')
    @Permissions('view.payments')
    async getPaymentRecodes() {
        return this.orderService.getPaymentRecodes();
    }
}