import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { AuditLogService } from "src/comman/auditlog/auditlog.service";
import { AuditLog, AuditLogDocument, AuditlogTypes, SubAuditlogTypes } from "src/comman/auditlog/schema/auditlog.schema";
import { EmailService } from "src/comman/email/email.service";
import { NotificationService } from "src/comman/notifications/notification.service";
import { Permission, PermissionDocument } from "src/comman/schams/permission.schema";
import { Role, RoleDocument } from "src/comman/schams/role.schema";
import { AccountStatus, User, UserDocument } from "src/comman/schams/user.schema";

import { AuthenticatedUser } from "src/comman/interfaces/authenticated-user.interface";
import { NotificationType } from "src/comman/notifications/schema/notification.schema";
import crypto from 'crypto'
import bcrypt from 'bcrypt'
import { CreatePermissionDto } from "./dtos/create-permission.dto";
import { UpdatePermissionDto } from "./dtos/update-permission";


@Injectable()
export class AdminService {
    constructor(
        @InjectModel(User.name)
        private readonly userModel: Model<UserDocument>,

        @InjectModel(Role.name)
        private readonly roleModel: Model<RoleDocument>,

        @InjectModel(AuditLog.name)
        private readonly auditlogModel: Model<AuditLogDocument>,

        @InjectModel(Permission.name)
        private readonly permissionModel: Model<PermissionDocument>,


        private readonly notificationService: NotificationService,
        private readonly auditlogService: AuditLogService,
        private readonly emailService: EmailService,
    ) { }


    async createPermission(
        user: AuthenticatedUser,
        dto: CreatePermissionDto,
        ipAddress: string,
        userAgent: string | null
    ) {
        const check_permission = await this.permissionModel.findOne({
            permission_source: dto.permission_source.toLowerCase()
        });

        if (check_permission) {
            throw new ConflictException("Permission already exists");
        }

        const create_permission = await this.permissionModel.create({
            permission_source: dto.permission_source,
            conditions: dto.conditions || []
        });

        const currentDate = new Date();

        await this.auditlogService.create(
            user.id,
            AuditlogTypes.PERMISSION,
            SubAuditlogTypes.CREATE_PERMISSION,
            {
                ipAddress,
                userAgent: userAgent || undefined,
                description: `Permission ${create_permission.permission_source} created by ${user.email} at ${currentDate.toLocaleString()}`
            }
        );

        await this.notificationService.CreateNotfication(
            user.id,
            NotificationType.PERMISSION,
            "Permission Created",
            `Permission ${create_permission.permission_source} successfully created`,
            user.id,
            {
                action: "CREATE_PERMISSION",
                permission: create_permission.permission_source
            }
        );

        return {
            success: true,
            message: "Permission Created Successfully"
        };
    }

    async updatePermission(
        user: AuthenticatedUser,
        dto: UpdatePermissionDto,
        ipAddress: string,
        userAgent: string | null
    ) {
        const check_permission = await this.permissionModel.findOne({
            permission_source: dto.permission_source?.toLowerCase()
        });

        if (!check_permission) {
            throw new NotFoundException("Permission not found");
        }

        const update_permission = await this.permissionModel.findByIdAndUpdate(
            check_permission._id,
            {
                ...(dto.permission_source && {
                    permission_source: dto.permission_source.toLowerCase()
                }),
                ...(dto.conditions !== undefined && {
                    conditions: dto.conditions
                })
            },
            { new: true, runValidators: true }
        );

        const currentDate = new Date();

        await this.auditlogService.create(
            user.id,
            AuditlogTypes.PERMISSION,
            SubAuditlogTypes.UPDATE_PERMISSION,
            {
                ipAddress,
                userAgent: userAgent || undefined,
                description: `Permission ${update_permission!.permission_source} updated by ${user.email} at ${currentDate.toLocaleString()}`
            }
        );

        await this.notificationService.CreateNotfication(
            user.id,
            NotificationType.PERMISSION,
            "Permission Updated",
            `Permission ${update_permission!.permission_source} successfully updated`,
            user.id,
            {
                action: "UPDATE_PERMISSION",
                permission: update_permission!.permission_source
            }
        );

        return {
            success: true,
            message: "Permission Updated Successfully"
        };
    }

    async assignPermissions(
        user: AuthenticatedUser,
        permissionId: string,
        roleID: string,
        ipAddress: string,
        userAgent: string | null
    ) {
        const permissioncheck = await this.permissionModel.findById(permissionId);

        if (!permissioncheck) {
            throw new NotFoundException("The Permission cannot be found");
        }

        const role = await this.roleModel.findById(roleID);

        if (!role) {
            throw new NotFoundException("The Role cannot be found");
        }

        if (role.permissions.some(
            permission => permission.toString() === permissionId
        )) {
            throw new ConflictException("Permission already assigned to this role");
        }

        const assignPermissiontoRole = await this.roleModel.findByIdAndUpdate(
            roleID,
            {
                $addToSet: {
                    permissions: permissioncheck._id
                }
            },
            { new: true }
        );

        const currentDate = new Date();

        await this.auditlogService.create(
            user.id,
            AuditlogTypes.PERMISSION,
            SubAuditlogTypes.ASSIGN_PERMISSION,
            {
                ipAddress,
                userAgent: userAgent || undefined,
                description: `Permission ${permissioncheck.permission_source} assigned to role ${role.role} by ${user.email} at ${currentDate.toLocaleString()}`
            }
        );

        await this.notificationService.CreateNotfication(
            user.id,
            NotificationType.PERMISSION,
            "Permission Assigned",
            `Permission ${permissioncheck.permission_source} successfully assigned to role ${role.role}`,
            user.id,
            {
                action: "ASSIGN_PERMISSION",
                permission: permissioncheck.permission_source,
                role: role.role
            }
        );

        return {
            success: true,
            message: "Permission Assigned Successfully"
        };
    }

    async removePermission(
        user: AuthenticatedUser,
        permissionId: string,
        roleID: string,
        ipAddress: string,
        userAgent: string | null
    ) {
        const permissioncheck = await this.permissionModel.findById(permissionId);

        if (!permissioncheck) {
            throw new NotFoundException("The Permission cannot be found");
        }

        const role = await this.roleModel.findById(roleID);

        if (!role) {
            throw new NotFoundException("The Role cannot be found");
        }

        if (!role.permissions.some(
            permission => permission.toString() === permissionId
        )) {
            throw new NotFoundException("Permission is not assigned to this role");
        }

        const removePermissionfromRole = await this.roleModel.findByIdAndUpdate(
            roleID,
            {
                $pull: {
                    permissions: permissioncheck._id
                }
            },
            { new: true }
        );

        const currentDate = new Date();

        await this.auditlogService.create(
            user.id,
            AuditlogTypes.PERMISSION,
            SubAuditlogTypes.REMOVE_PERMISSION,
            {
                ipAddress,
                userAgent: userAgent || undefined,
                description: `Permission ${permissioncheck.permission_source} removed from role ${role.role} by ${user.email} at ${currentDate.toLocaleString()}`
            }
        );

        await this.notificationService.CreateNotfication(
            user.id,
            NotificationType.PERMISSION,
            "Permission Removed",
            `Permission ${permissioncheck.permission_source} successfully removed from role ${role.role}`,
            user.id,
            {
                action: "REMOVE_PERMISSION",
                permission: permissioncheck.permission_source,
                role: role.role
            }
        );

        return {
            success: true,
            message: "Permission Removed Successfully"
        };
    }

    async fetchroles(
    ) {
        const roles = await this.roleModel.find()

        return {
            success: true,
            message: "All roles Fetched Success",
            result: roles
        }
    }

    async fetchroleByID(
        id: string
    ) {
        const role = await this.roleModel.findById(id)

        if (!role) {
            throw new NotFoundException("The Role cannot be found")
        }

        return {
            success: true,
            message: "All role Fetched Success",
            result: role
        }
    }

    async fetchUsers() {
        const users = await this.userModel.find()

        return {
            success: true,
            message: "All users Fetched Success",
            result: users
        }
    }

    async fetchUser(
        id: string
    ) {
        const fetchuser = await this.userModel.findById(id)

        if (!fetchuser) {
            throw new NotFoundException("The User cannt be found")
        }

        return {
            success: true,
            message: "User with Profile Fetched Success",
            result: fetchuser
        }
    }
} 