import { Body, Controller, ForbiddenException, Get, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { ProductService } from "./product.service";
import type { AuthenticatedUser } from "src/comman/interfaces/authenticated-user.interface";
import type { Request } from "express";
import { JwtAuthGuard } from "src/comman/guards/jwt-auth.guard";
import { PermissionGuard } from "src/comman/guards/permission.guard";
import { Permissions } from "src/comman/decorator/permission.decorator";
import { CurrentUser } from "src/comman/decorator/current-user.decorator";
import { CreateBrandDto } from "./dtos/create-brand.dto";
import { getClientIp, getLocationFromIp } from "src/comman/utils/location.util";
import { UpdateBrandDto } from "./dtos/update-brand.dto";
import { CreateCategoryDto } from "./dtos/create-category.dto";
import { UpdateProductDto } from "./dtos/update-product.dto";
import { CreateProductDto } from "./dtos/create-product.dto";

@Controller('api/v1/products/')
export class ProductController {
    constructor(
        private readonly productService: ProductService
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

    @Post('create-brand')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('product.create-brand')
    async CreateBrand(
        @CurrentUser() user: AuthenticatedUser,
        @Body() dto: CreateBrandDto,
        @Req() request: Request,
    ) {
        this.checkSuperAdmin(request);
        const ipAddress = getClientIp(request);
        const location = await getLocationFromIp(request);
        const userAgent = request.headers['user-agent'] || null;

        return this.productService.CreateBrand(
            user,
            dto,
            ipAddress,
            userAgent
        )
    }

    @Patch('update-brand/:id')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('product.update-brand')
    async UpdateBrand(
        @CurrentUser() user: AuthenticatedUser,
        @Param('id') brandID: string,
        @Body() dto: UpdateBrandDto,
        @Req() request: Request,
    ) {
        this.checkSuperAdmin(request);
        const ipAddress = getClientIp(request);
        const location = await getLocationFromIp(request);
        const userAgent = request.headers['user-agent'] || null;

        return this.productService.UpdateBrand(
            user,
            brandID,
            dto,
            ipAddress,
            userAgent
        )
    }

    @Get('fetch-brands')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('product.fetch-brands')
    async FetchBrands() {
        return this.productService.fetchBrands()
    }

    @Get('fetch-active-brands')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('product.fetch-active-brands')
    async FetchActiveBrands() {
        return this.productService.fetchActiveBrands()
    }

    @Get('fetch-active-brand/:id')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('product.fetch-active-brands')
    async FetchBrand(
        @Param('id') brandID: string,
    ) {
        return this.productService.fetchoneBrand(brandID)
    }

    // categories


    @Post('create-category')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('product.create-category')
    async CreateCategory(
        @CurrentUser() user: AuthenticatedUser,
        @Body() dto: CreateCategoryDto,
        @Req() request: Request,
    ) {
        this.checkSuperAdmin(request);
        const ipAddress = getClientIp(request);
        const location = await getLocationFromIp(request);
        const userAgent = request.headers['user-agent'] || null;

        return this.productService.createCategory(
            user,
            dto,
            ipAddress,
            userAgent
        )
    }

    @Patch('update-category/:id')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('product.update-category')
    async UpdateCategory(
        @CurrentUser() user: AuthenticatedUser,
        @Param('id') categoryID: string,
        @Body() dto: UpdateBrandDto,
        @Req() request: Request,
    ) {
        this.checkSuperAdmin(request);
        const ipAddress = getClientIp(request);
        const location = await getLocationFromIp(request);
        const userAgent = request.headers['user-agent'] || null;

        return this.productService.UpdateCategory(
            user,
            categoryID,
            dto,
            ipAddress,
            userAgent
        )
    }

    @Get('fetch-categories')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('product.fetch-categories')
    async FetchCategories() {
        return this.productService.fetchCategories()
    }

    @Get('fetch-active-categories')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('product.fetch-active-categories')
    async FetchActiveCategories() {
        return this.productService.fetchActiveCategories()
    }

    @Get('fetch-category/:id')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('product.fetch-category')
    async FetchCategory(
        @Param('id') categoryID: string,
    ) {
        return this.productService.fetchCategory(categoryID)
    }

    // Products

    @Post('create-product')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('product.create-product')
    async CreateProduct(
        @CurrentUser() user: AuthenticatedUser,
        @Body() dto: CreateProductDto,
        @Req() request: Request,
    ) {
        this.checkSuperAdmin(request);
        const ipAddress = getClientIp(request);
        const location = await getLocationFromIp(request);
        const userAgent = request.headers['user-agent'] || null;

        return this.productService.CreateProducts(
            user,
            dto,
            ipAddress,
            userAgent
        )
    }

    @Patch('update-product/:id')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('product.update-product')
    async UpdateProduct(
        @CurrentUser() user: AuthenticatedUser,
        @Param('id') productID: string,
        @Body() dto: UpdateProductDto,
        @Req() request: Request,
    ) {
        this.checkSuperAdmin(request);
        const ipAddress = getClientIp(request);
        const location = await getLocationFromIp(request);
        const userAgent = request.headers['user-agent'] || null;

        return this.productService.UpdateProduct(
            user,
            productID,
            dto,
            ipAddress,
            userAgent
        )
    }

    @Get('fetch-products')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('product.fetch-products')
    async FetchProducts() {
        return this.productService.fetchProducts()
    }

    @Get('fetch-active-products')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('product.fetch-active-products')
    async FetchActiveProducts() {
        return this.productService.fetchActiveProducts()
    }

    @Get('fetch-product/:id')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('product.fetch-product')
    async FetchProduct(
        @Param('id') productID: string,
    ) {
        return this.productService.fetchProduct(productID)
    }


}