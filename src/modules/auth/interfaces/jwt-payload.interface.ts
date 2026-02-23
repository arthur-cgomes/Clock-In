import { UserTypeEnum } from '../../user/entity/user.entity';

export interface JwtPayload {
  userId: string;
  email: string;
  userType: UserTypeEnum;
}

export interface JwtResponse {
  expiresIn: number;
  accessToken: string;
  refreshToken: string;
  userId: string;
}
