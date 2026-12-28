import { Body, Controller, ForbiddenException, Post, Req, UseGuards, Param, Patch, Delete } from "@nestjs/common";
import { AdminService } from "./admin.service";
import { JwtAuthGuard } from "src/comman/guards/jwt-auth.guard";
import { PermissionGuard } from "src/comman/guards/permission.guard";
import { Permissions } from "src/comman/decorator/permission.decorator";
import { CurrentUser } from "src/comman/decorator/current-user.decorator";
import type { AuthenticatedUser } from "src/comman/interfaces/authenticated-user.interface";
import type { Request } from "express";
import { getClientIp, getLocationFromIp } from "src/comman/utils/location.util";
import { UpdatePermissionDto } from "./dtos/update-permission";
import { CreatePermissionDto } from "./dtos/create-permission.dto";

@Controller('api/v1/admin')
export class AdminController {
    constructor(
        private readonly adminService: AdminService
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


    @Post('/create-permission')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('permission.create')
    async createPermission(
        @CurrentUser() user: AuthenticatedUser,
        @Body() dto: CreatePermissionDto,
        @Req() request: Request,
    ) {
        this.checkSuperAdmin(request);
        const ipAddress = getClientIp(request);
        const location = await getLocationFromIp(request);
        const userAgent = request.headers['user-agent'] || null;

        return this.adminService.createPermission(
            user,
            dto,
            ipAddress,
            userAgent
        );
    }

    @Patch('/update-permission')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('permission.update')
    async updatePermission(
        @CurrentUser() user: AuthenticatedUser,
        @Body() dto: UpdatePermissionDto,
        @Req() request: Request,
    ) {
        this.checkSuperAdmin(request);
        const ipAddress = getClientIp(request);
        const location = await getLocationFromIp(request);
        const userAgent = request.headers['user-agent'] || null;

        return this.adminService.updatePermission(
            user,
            dto,
            ipAddress,
            userAgent
        );
    }

    @Post('/assign-permission/:permissionId/:roleID')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('permission.assign')
    async assignPermissions(
        @CurrentUser() user: AuthenticatedUser,
        @Param('permissionId') permissionId: string,
        @Param('roleID') roleID: string,
        @Req() request: Request,
    ) {
        this.checkSuperAdmin(request);
        const ipAddress = getClientIp(request);
        const location = await getLocationFromIp(request);
        const userAgent = request.headers['user-agent'] || null;

        return this.adminService.assignPermissions(
            user,
            permissionId,
            roleID,
            ipAddress,
            userAgent
        );
    }

    @Delete('/remove-permission/:permissionId/:roleID')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('permission.remove')
    async removePermission(
        @CurrentUser() user: AuthenticatedUser,
        @Param('permissionId') permissionId: string,
        @Param('roleID') roleID: string,
        @Req() request: Request,
    ) {
        this.checkSuperAdmin(request);
        const ipAddress = getClientIp(request);
        const location = await getLocationFromIp(request);
        const userAgent = request.headers['user-agent'] || null;

        return this.adminService.removePermission(
            user,
            permissionId,
            roleID,
            ipAddress,
            userAgent
        );
    }

    @Post('/fetch-roles')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('role.read')
    async fetchroles(
        @Req() request: Request,
    ) {
        this.checkSuperAdmin(request);

        return this.adminService.fetchroles();
    }

    @Post('/fetch-role/:id')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('role.read')
    async fetchroleByID(
        @Param('id') id: string,
        @Req() request: Request,
    ) {
        this.checkSuperAdmin(request);

        return this.adminService.fetchroleByID(id);
    }

    @Post('/fetch-users')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('user.read')
    async fetchUsers(
        @Req() request: Request,
    ) {
        this.checkSuperAdmin(request);

        return this.adminService.fetchUsers();
    }

    @Post('/fetch-user/:id')
    @UseGuards(JwtAuthGuard, PermissionGuard)
    @Permissions('user.read')
    async fetchUser(
        @Param('id') id: string,
        @Req() request: Request,
    ) {
        this.checkSuperAdmin(request);

        return this.adminService.fetchUser(id);
    }

}
