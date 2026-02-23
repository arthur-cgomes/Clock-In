import { SetMetadata } from '@nestjs/common';
import { UserTypeEnum } from '../../modules/user/entity/user.entity';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: UserTypeEnum[]) =>
  SetMetadata(ROLES_KEY, roles);
