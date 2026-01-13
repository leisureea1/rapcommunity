import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../users/entities/user.entity';

export const ROLES_KEY = 'roles';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // 默认需要 admin 或 moderator 角色
    const roles = requiredRoles || [UserRole.ADMIN, UserRole.MODERATOR];

    const { user } = context.switchToHttp().getRequest();
    
    if (!user) {
      throw new ForbiddenException('未登录');
    }

    if (!roles.includes(user.role)) {
      throw new ForbiddenException('权限不足');
    }

    return true;
  }
}
