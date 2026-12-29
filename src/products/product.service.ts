import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { AuditLog, AuditlogTypes, SubAuditlogTypes } from "src/comman/auditlog/schema/auditlog.schema";
import { Role, RoleDocument } from "src/comman/schams/role.schema";
import { User, UserDocument } from "src/comman/schams/user.schema";
import { Brand, BrandDocument, BrandStatus } from "./schemas/brand.schema";
import { Category, CategoryDocument, CategoryStatus } from "./schemas/category.schema";
import { Product, ProductDocument, ProductStatus } from "./schemas/product.schema";
import { EmailService } from "src/comman/email/email.service";
import { NotificationService } from "src/comman/notifications/notification.service";
import { AuditLogService } from "src/comman/auditlog/auditlog.service";
import { AuthenticatedUser } from "src/comman/interfaces/authenticated-user.interface";
import { CreateBrandDto } from "./dtos/create-brand.dto";
import { NotificationType } from "src/comman/notifications/schema/notification.schema";
import { UpdateBrandDto } from "./dtos/update-brand.dto";
import { CreateCategoryDto } from "./dtos/create-category.dto";
import { UpdateCategoryDto } from "./dtos/update-category.dto";
import { CreateProductDto } from "./dtos/create-product.dto";
import { UpdateProductDto } from "./dtos/update-product.dto";

@Injectable()
export class ProductService {
    constructor(
        @InjectModel(User.name)
        private readonly userModel: Model<UserDocument>,

        @InjectModel(Role.name)
        private readonly roleModel: Model<RoleDocument>,

        @InjectModel(Brand.name)
        private readonly brandModel: Model<BrandDocument>,

        @InjectModel(Category.name)
        private readonly categoryModel: Model<CategoryDocument>,

        @InjectModel(Product.name)
        private readonly productModel: Model<ProductDocument>,

        private readonly emailService: EmailService,
        private readonly notificationService: NotificationService,
        private readonly auditlogService: AuditLogService,

    ) { }

    async CreateBrand(
        user: AuthenticatedUser,
        dto: CreateBrandDto,
        ipAddress: string,
        userAgent: string | null
    ) {
        const checkuser = await this.userModel.findOne({ email: user.email });

        if (!checkuser) {
            throw new NotFoundException("The User cannot be found");
        }

        const checkrole = await this.roleModel.findById(checkuser.roleId);

        if (!checkrole) {
            throw new NotFoundException("The Role Cannot be found");
        }

        if (checkrole.role !== "SUPER_ADMIN") {
            throw new UnauthorizedException("SuperAdmin Can only Acccess this")
        }

        const checkBrand = await this.brandModel.findOne({
            $or: [
                { brandName: dto.brandName },
                { brandCode: dto.brandCode }
            ]
        });

        if (checkBrand) {
            throw new ConflictException("The Brand Name or Code Already Registered in System");
        }

        const create_brand = await this.brandModel.create({
            brandName: dto.brandName,
            brandCode: dto.brandCode,
            description: dto.description,
            createdBy: user.id
        });

        await this.auditlogService.create(
            user.id,
            AuditlogTypes.PRODUCT,
            SubAuditlogTypes.CREATE_BRAND,
            {
                ipAddress,
                userAgent: userAgent || undefined,
                description: `Brand ${create_brand.brandName} created successfully.`,
            }
        );

        await this.notificationService.CreateNotfication(
            user.id,
            NotificationType.PRODUCT,
            "Brand Created Successfully",
            `Brand ${create_brand.brandName} was successfully created at ${new Date().toLocaleString()}.`,
            user.id,
            {
                action: "CREATE_BRAND",
            }
        );

        return {
            success: true,
            message: "Brand Created Success"
        };
    }



    async UpdateBrand(
        user: AuthenticatedUser,
        brandID: string,
        dto: UpdateBrandDto,
        ipAddress: string,
        userAgent: string | null
    ) {
        const checkuser = await this.userModel.findOne({ email: user.email });

        if (!checkuser) {
            throw new NotFoundException("The User cannot be found");
        }

        const checkrole = await this.roleModel.findById(checkuser.roleId);

        if (!checkrole) {
            throw new NotFoundException("The Role Cannot be found");
        }

        if (checkrole.role !== "SUPER_ADMIN") {
            throw new UnauthorizedException("SuperAdmin Can only Acccess this")
        }

        const checkBrand = await this.brandModel.findById(brandID);

        if (!checkBrand) {
            throw new NotFoundException("The Brand Cannot be found");
        }

        if (dto.brandName?.trim()) {
            const checkBrandName = await this.brandModel.findOne({
                brandName: dto.brandName,
                _id: { $ne: brandID }
            });

            if (checkBrandName) {
                throw new ConflictException("The Brand Name Already Registered in System");
            }

            checkBrand.brandName = dto.brandName;
        }

        if (dto.brandCode?.trim()) {
            const checkBrandCode = await this.brandModel.findOne({
                brandCode: dto.brandCode,
                _id: { $ne: brandID }
            });

            if (checkBrandCode) {
                throw new ConflictException("The Brand Code Already Registered in System");
            }

            checkBrand.brandCode = dto.brandCode;
        }

        if (dto.description?.trim()) {
            checkBrand.description = dto.description;
        }

        if (dto.brandStatus !== undefined) {
            checkBrand.brandStatus = dto.brandStatus;
        }

        checkBrand.updatedBy = new Types.ObjectId(user.id);

        await checkBrand.save();

        await this.auditlogService.create(
            user.id,
            AuditlogTypes.PRODUCT,
            SubAuditlogTypes.UPDATE_BRAND,
            {
                ipAddress,
                userAgent: userAgent || undefined,
                description: `Brand ${checkBrand.brandName} updated successfully.`,
            }
        );

        await this.notificationService.CreateNotfication(
            user.id,
            NotificationType.PRODUCT,
            "Brand Updated Successfully",
            `Brand ${checkBrand.brandName} was successfully updated at ${new Date().toLocaleString()}.`,
            user.id,
            {
                action: "UPDATE_BRAND",
            }
        );

        return {
            success: true,
            message: "Brand Updated Success"
        };
    }

    async fetchBrands(
    ) {
        const brands = await this.brandModel.find()

        return {
            success: true,
            message: "Brand Fetched Success",
            result: brands
        }
    }

    async fetchActiveBrands() {
        const active_brands = await this.brandModel.find({ brandStatus: BrandStatus.ACTIVE })

        return {
            success: true,
            message: "Active Brand Fetched Success",
            result: active_brands
        }
    }

    async fetchoneBrand(
        brandID: string
    ) {
        const brand = await this.brandModel.findById(brandID)

        if (!brand) {
            throw new NotFoundException("The Brand Cannot be found")
        }

        return {
            success: true,
            message: "Brand Fetched Success",
            result: brand
        }
    }


    // create category


    async createCategory(
        user: AuthenticatedUser,
        dto: CreateCategoryDto,
        ipAddress: string,
        userAgent: string | null
    ) {
        const checkuser = await this.userModel.findOne({ email: user.email });

        if (!checkuser) {
            throw new NotFoundException("The User cannot be found");
        }

        const checkrole = await this.roleModel.findById(checkuser.roleId);

        if (!checkrole) {
            throw new NotFoundException("The Role cannot be found");
        }

        if (checkrole.role !== "SUPER_ADMIN") {
            throw new UnauthorizedException("This can access only by SuperAdmin");
        }

        const checkcategory = await this.categoryModel.findOne({
            $or: [
                { categoryName: dto.categoryName.trim() },
                { categoryCode: dto.categoryCode.trim().toUpperCase() }
            ]
        });

        if (checkcategory) {
            throw new ConflictException("The Category Name or Code Already Registered in System");
        }

        const create_category = await this.categoryModel.create({
            categoryName: dto.categoryName,
            categoryCode: dto.categoryCode,
            description: dto.description,
            categoryStatus: dto.categoryStatus,
            createdBy: new Types.ObjectId(user.id)
        });

        await this.auditlogService.create(
            user.id,
            AuditlogTypes.PRODUCT,
            SubAuditlogTypes.CREATE_CATEGORY,
            {
                ipAddress,
                userAgent: userAgent || undefined,
                description: `Category ${create_category.categoryName} created successfully.`,
            }
        );

        await this.notificationService.CreateNotfication(
            user.id,
            NotificationType.PRODUCT,
            "Category Created Successfully",
            `Category ${create_category.categoryName} was successfully created at ${new Date().toLocaleString()}.`,
            user.id,
            {
                action: "CREATE_CATEGORY",
            }
        );

        return {
            success: true,
            message: "Category Created Success"
        };
    }



    async UpdateCategory(
        user: AuthenticatedUser,
        categoryID: string,
        dto: UpdateCategoryDto,
        ipAddress: string,
        userAgent: string | null
    ) {
        const checkuser = await this.userModel.findOne({ email: user.email });

        if (!checkuser) {
            throw new NotFoundException("The User cannot be found");
        }

        const checkrole = await this.roleModel.findById(checkuser.roleId);

        if (!checkrole) {
            throw new NotFoundException("The Role cannot be found");
        }

        if (checkrole.role !== "SUPER_ADMIN") {
            throw new UnauthorizedException("This can access only by SuperAdmin");
        }

        const checkCategory = await this.categoryModel.findById(categoryID);

        if (!checkCategory) {
            throw new NotFoundException("The Category Cannot be found");
        }

        if (dto.categoryName?.trim()) {
            const checkCategoryName = await this.categoryModel.findOne({
                categoryName: dto.categoryName.trim(),
                _id: { $ne: categoryID }
            });

            if (checkCategoryName) {
                throw new ConflictException("The Category Name Already Registered in System");
            }

            checkCategory.categoryName = dto.categoryName;
        }

        if (dto.categoryCode?.trim()) {
            const checkCategoryCode = await this.categoryModel.findOne({
                categoryCode: dto.categoryCode.trim().toUpperCase(),
                _id: { $ne: categoryID }
            });

            if (checkCategoryCode) {
                throw new ConflictException("The Category Code Already Registered in System");
            }

            checkCategory.categoryCode = dto.categoryCode;
        }

        if (dto.description !== undefined) {
            checkCategory.description = dto.description;
        }

        if (dto.categoryStatus !== undefined) {
            checkCategory.categoryStatus = dto.categoryStatus;
        }

        checkCategory.updatedBy = new Types.ObjectId(user.id);

        await checkCategory.save();

        await this.auditlogService.create(
            user.id,
            AuditlogTypes.PRODUCT,
            SubAuditlogTypes.UPDATE_CATEGORY,
            {
                ipAddress,
                userAgent: userAgent || undefined,
                description: `Category ${checkCategory.categoryName} updated successfully.`,
            }
        );

        await this.notificationService.CreateNotfication(
            user.id,
            NotificationType.PRODUCT,
            "Category Updated Successfully",
            `Category ${checkCategory.categoryName} was successfully updated at ${new Date().toLocaleString()}.`,
            user.id,
            {
                action: "UPDATE_CATEGORY",
            }
        );

        return {
            success: true,
            message: "Category Updated Success"
        };
    }

    async fetchCategories() {
        const categories = await this.categoryModel.find()

        return {
            success: true,
            message: "All Categories Fetched Success",
            result: categories,
        }
    }

    async fetchActiveCategories() {
        const active_categories = await this.categoryModel.find({ categoryStatus: CategoryStatus.ACTIVE })

        return {
            success: true,
            message: "All Active Categories Fetched Success",
            result: active_categories,
        }
    }

    async fetchCategory(
        categoryID: string
    ) {
        const category = await this.categoryModel.findById(categoryID)

        return {
            success: true,
            message: "Category fetched Success",
            result: category
        }
    }

    // Products


    async CreateProducts(
        user: AuthenticatedUser,
        dto: CreateProductDto,
        ipAddress: string,
        userAgent: string | null
    ) {
        const checkuser = await this.userModel.findOne({ email: user.email });

        if (!checkuser) {
            throw new NotFoundException("The User cannot be found");
        }

        // const checkrole = await this.roleModel.findById(checkuser.roleId);

        // if (!checkrole) {
        //     throw new NotFoundException("The Role cannot be found");
        // }

        // if (checkrole.role !== "SUPER_ADMIN") {
        //     throw new UnauthorizedException("This can access only by SuperAdmin");
        // }

        const checkcategory = await this.categoryModel.findById(dto.categoryId);

        if (!checkcategory) {
            throw new NotFoundException("The Category cannot be found");
        }

        if (checkcategory.categoryStatus !== CategoryStatus.ACTIVE) {
            throw new ConflictException("The Category is not Active");
        }

        if (dto.brandId) {
            const checkbrand = await this.brandModel.findById(dto.brandId);

            if (!checkbrand) {
                throw new NotFoundException("The Brand cannot be found");
            }

            if (checkbrand.brandStatus !== BrandStatus.ACTIVE) {
                throw new ConflictException("The Brand is not Active");
            }
        }

        const checkproduct = await this.productModel.findOne({
            $or: [
                { productName: dto.productName.trim() },
                { productCode: dto.productCode.trim().toUpperCase() },
                ...(dto.barcode ? [{ barcode: dto.barcode.trim() }] : [])
            ]
        });

        if (checkproduct) {
            throw new ConflictException("The Product Name, Code or Barcode Already Registered in System");
        }

        const create_product = await this.productModel.create({
            productName: dto.productName,
            productCode: dto.productCode,
            barcode: dto.barcode,
            categoryId: new Types.ObjectId(dto.categoryId),
            brandId: dto.brandId ? new Types.ObjectId(dto.brandId) : undefined,
            description: dto.description,
            purchasePrice: dto.purchasePrice,
            sellingPrice: dto.sellingPrice,
            wholesalePrice: dto.wholesalePrice,
            stockQuantity: dto.stockQuantity,
            unit: dto.unit,
            taxRate: dto.taxRate,
            isTaxable: dto.isTaxable,
            productStatus: dto.productStatus,
            createdBy: new Types.ObjectId(user.id)
        });

        await this.auditlogService.create(
            user.id,
            AuditlogTypes.PRODUCT,
            SubAuditlogTypes.CREATE_PRODUCT,
            {
                ipAddress,
                userAgent: userAgent || undefined,
                description: `Product ${create_product.productName} created successfully.`,
            }
        );

        await this.notificationService.CreateNotfication(
            user.id,
            NotificationType.PRODUCT,
            "Product Created Successfully",
            `Product ${create_product.productName} was successfully created at ${new Date().toLocaleString()}.`,
            user.id,
            {
                action: "CREATE_PRODUCT",
            }
        );

        return {
            success: true,
            message: "Product Created Success"
        };
    }


    async UpdateProduct(
        user: AuthenticatedUser,
        productID: string,
        dto: UpdateProductDto,
        ipAddress: string,
        userAgent: string | null
    ) {
        const checkuser = await this.userModel.findOne({ email: user.email });

        if (!checkuser) {
            throw new NotFoundException("The User cannot be found");
        }

        // const checkrole = await this.roleModel.findById(checkuser.roleId);

        // if (!checkrole) {
        //     throw new NotFoundException("The Role cannot be found");
        // }

        // if (checkrole.role !== "SUPER_ADMIN") {
        //     throw new UnauthorizedException("This can access only by SuperAdmin");
        // }

        const checkProduct = await this.productModel.findById(productID);

        if (!checkProduct) {
            throw new NotFoundException("The Product cannot be found");
        }

        if (dto.productName?.trim()) {
            const checkProductName = await this.productModel.findOne({
                productName: dto.productName.trim(),
                _id: { $ne: productID }
            });

            if (checkProductName) {
                throw new ConflictException("The Product Name Already Registered in System");
            }

            checkProduct.productName = dto.productName;
        }

        if (dto.productCode?.trim()) {
            const checkProductCode = await this.productModel.findOne({
                productCode: dto.productCode.trim().toUpperCase(),
                _id: { $ne: productID }
            });

            if (checkProductCode) {
                throw new ConflictException("The Product Code Already Registered in System");
            }

            checkProduct.productCode = dto.productCode;
        }

        if (dto.barcode?.trim()) {
            const checkBarcode = await this.productModel.findOne({
                barcode: dto.barcode.trim(),
                _id: { $ne: productID }
            });

            if (checkBarcode) {
                throw new ConflictException("The Product Barcode Already Registered in System");
            }

            checkProduct.barcode = dto.barcode;
        }

        if (dto.categoryId) {
            const checkcategory = await this.categoryModel.findById(dto.categoryId);

            if (!checkcategory) {
                throw new NotFoundException("The Category cannot be found");
            }

            if (checkcategory.categoryStatus !== CategoryStatus.ACTIVE) {
                throw new ConflictException("The Category is not Active");
            }

            checkProduct.categoryId = new Types.ObjectId(dto.categoryId);
        }

        if (dto.brandId) {
            const checkbrand = await this.brandModel.findById(dto.brandId);

            if (!checkbrand) {
                throw new NotFoundException("The Brand cannot be found");
            }

            if (checkbrand.brandStatus !== BrandStatus.ACTIVE) {
                throw new ConflictException("The Brand is not Active");
            }

            checkProduct.brandId = new Types.ObjectId(dto.brandId);
        }

        if (dto.description !== undefined) {
            checkProduct.description = dto.description;
        }

        if (dto.purchasePrice !== undefined) {
            checkProduct.purchasePrice = dto.purchasePrice;
        }

        if (dto.sellingPrice !== undefined) {
            checkProduct.sellingPrice = dto.sellingPrice;
        }

        if (dto.wholesalePrice !== undefined) {
            checkProduct.wholesalePrice = dto.wholesalePrice;
        }

        if (dto.stockQuantity !== undefined) {
            checkProduct.stockQuantity = dto.stockQuantity;
        }

        if (dto.unit !== undefined) {
            checkProduct.unit = dto.unit;
        }

        if (dto.taxRate !== undefined) {
            checkProduct.taxRate = dto.taxRate;
        }

        if (dto.isTaxable !== undefined) {
            checkProduct.isTaxable = dto.isTaxable;
        }

        if (dto.productStatus !== undefined) {
            checkProduct.productStatus = dto.productStatus;
        }

        checkProduct.updatedBy = new Types.ObjectId(user.id);

        await checkProduct.save();

        await this.auditlogService.create(
            user.id,
            AuditlogTypes.PRODUCT,
            SubAuditlogTypes.UPDATE_PRODUCT,
            {
                ipAddress,
                userAgent: userAgent || undefined,
                description: `Product ${checkProduct.productName} updated successfully.`,
            }
        );

        await this.notificationService.CreateNotfication(
            user.id,
            NotificationType.PRODUCT,
            "Product Updated Successfully",
            `Product ${checkProduct.productName} was successfully updated at ${new Date().toLocaleString()}.`,
            user.id,
            {
                action: "UPDATE_PRODUCT",
            }
        );

        return {
            success: true,
            message: "Product Updated Success"
        };
    }

    async fetchProducts() {
        const products = await this.productModel.find()
            .populate('categoryId')
            .populate('brandId')

        return {
            success: true,
            message: "Fetch Products Success",
            result: products
        }
    }

    async fetchActiveProducts() {
        const active_products = await this.productModel.find({ productStatus: ProductStatus.ACTIVE })
            .populate('categoryId')
            .populate('brandId')

        return {
            success: true,
            message: "All Active Products Fetched Success",
            result: active_products,
        }
    }

    async fetchProduct(productID) {
        const product = await this.productModel.findById(productID)
            .populate('categoryId')
            .populate('brandId')

        if (!product) {
            throw new NotFoundException("The Product Cannot be found")
        }

        return {
            success: true,
            message: "Product Fetched Success",
            result: product
        }
    }
}