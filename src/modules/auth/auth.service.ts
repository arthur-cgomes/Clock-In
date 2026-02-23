import {
  Injectable,
  HttpException,
  HttpStatus,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import * as bcrypt from "bcrypt";
import * as crypto from "crypto";
import { JwtPayload, JwtResponse } from "./interfaces/jwt-payload.interface";
import { AuthPayload } from "./interfaces/auth.interface";
import { UserService } from "../../modules/user/user.service";
import { User } from "../../modules/user/entity/user.entity";
import { RefreshToken } from "./entity/refresh-token.entity";

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private configService: ConfigService,
    @InjectRepository(RefreshToken)
    private refreshTokenRepository: Repository<RefreshToken>,
  ) {}

  async validateUserByPassword(
    loginAttempt: AuthPayload,
  ): Promise<JwtResponse> {
    const userToAttempt = await this.userService.checkUserToLogin(
      loginAttempt.email,
    );

    if (!userToAttempt.checkPassword(loginAttempt.password)) {
      throw new HttpException("invalid password", HttpStatus.FORBIDDEN);
    }

    return this.createTokenPair(userToAttempt);
  }

  async createTokenPair(user: User): Promise<JwtResponse> {
    const payload: JwtPayload = {
      email: user.email,
      userId: user.id,
      userType: user.userType,
    };

    const accessToken = this.jwtService.sign(payload);

    const rawRefreshToken = crypto.randomUUID();
    const hashedToken = await bcrypt.hash(rawRefreshToken, 10);

    const expireDays = this.configService.get<number>(
      "REFRESH_TOKEN_EXPIRE_DAYS",
      7,
    );
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expireDays);

    await this.refreshTokenRepository.update(
      { userId: user.id, revoked: false },
      { revoked: true, active: false },
    );

    const refreshTokenEntity = this.refreshTokenRepository.create({
      userId: user.id,
      token: hashedToken,
      expiresAt,
    });
    await this.refreshTokenRepository.save(refreshTokenEntity);

    const expireIn = this.configService.get<number>("EXPIRE_IN", 900);

    return {
      expiresIn: expireIn,
      accessToken,
      refreshToken: rawRefreshToken,
      userId: user.id,
    };
  }

  async refreshAccessToken(
    rawRefreshToken: string,
    userId: string,
  ): Promise<JwtResponse> {
    const tokenRecords = await this.refreshTokenRepository.find({
      where: { userId, revoked: false, active: true },
      select: ["id", "token", "expiresAt", "userId"],
    });

    let validRecord: RefreshToken | null = null;
    for (const record of tokenRecords) {
      const matches = await bcrypt.compare(rawRefreshToken, record.token);
      if (matches) {
        validRecord = record;
        break;
      }
    }

    if (!validRecord) {
      throw new UnauthorizedException("invalid refresh token");
    }

    if (validRecord.expiresAt < new Date()) {
      await this.refreshTokenRepository.update(validRecord.id, {
        revoked: true,
        active: false,
      });
      throw new UnauthorizedException("expired refresh token");
    }

    await this.refreshTokenRepository.update(validRecord.id, {
      revoked: true,
      active: false,
    });

    const user = await this.userService.getUserById(userId);
    return this.createTokenPair(user);
  }

  async logout(userId: string): Promise<void> {
    await this.refreshTokenRepository.update(
      { userId, revoked: false },
      { revoked: true, active: false },
    );
  }

  async validateUserByJwt(payload: JwtPayload): Promise<User> {
    return this.userService.getUserById(payload.userId);
  }
}
