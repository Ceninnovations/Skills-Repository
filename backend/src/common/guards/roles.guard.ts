import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../enums';
import { ROLES_KEY } from '../decorators/roles.decorator';

/**
 * Role hierarchy: a higher role satisfies any requirement met by a lower one.
 * super_admin > admin > editor > viewer
 */
const RANK: Record<Role, number> = {
  [Role.SuperAdmin]: 4,
  [Role.Admin]: 3,
  [Role.Editor]: 2,
  [Role.Viewer]: 1,
};

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    if (!user?.role) {
      throw new ForbiddenException('No role on request');
    }

    const userRank = RANK[user.role as Role] ?? 0;
    const minRequired = Math.min(...required.map((r) => RANK[r] ?? 99));
    if (userRank < minRequired) {
      throw new ForbiddenException('Insufficient role');
    }
    return true;
  }
}
