import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { UserTypeEnum } from "../../modules/user/entity/user.entity";
import { ROLES_KEY } from "../decorators/roles.decorator";

const ROLE_HIERARCHY: Record<UserTypeEnum, number> = {
  [UserTypeEnum.SUPER_ADMIN]: 100,
  [UserTypeEnum.COMPANY_ADMIN]: 80,
  [UserTypeEnum.TEAM_ADMIN]: 60,
  [UserTypeEnum.COLLABORATOR]: 40,
  [UserTypeEnum.FREE_TRIAL]: 20,
};

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserTypeEnum[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) return true;

    const { user } = context.switchToHttp().getRequest();

    if (!user?.userType) {
      throw new ForbiddenException("access denied");
    }

    const userLevel = ROLE_HIERARCHY[user.userType as UserTypeEnum] ?? 0;
    const minRequired = Math.min(
      ...requiredRoles.map((r) => ROLE_HIERARCHY[r] ?? 0),
    );

    if (userLevel < minRequired) {
      throw new ForbiddenException("insufficient permissions");
    }

    return true;
  }
}
