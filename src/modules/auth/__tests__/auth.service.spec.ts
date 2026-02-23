import { Test, TestingModule } from "@nestjs/testing";
import { AuthService } from "../auth.service";
import { UserService } from "../../user/user.service";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { getRepositoryToken } from "@nestjs/typeorm";
import {
  repositoryMockFactory,
  MockRepository,
} from "../../../common/mock/test.util";
import { RefreshToken } from "../entity/refresh-token.entity";
import { Repository } from "typeorm";
import { User } from "../../user/entity/user.entity";
import {
  HttpException,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { AuthPayload } from "../interfaces/auth.interface";
import { JwtPayload } from "../interfaces/jwt-payload.interface";
import { UserTypeEnum } from "../../user/entity/user.entity";

describe("AuthService", () => {
  let service: AuthService;
  let userService: UserService;
  let refreshTokenRepoMock: MockRepository<Repository<RefreshToken>>;

  const mockUser: User = {
    id: "user-uuid",
    email: "user@test.com",
    password: "hashed",
    name: "Test User",
    cpf: "000.000.000-00",
    birthDate: new Date(),
    phone: "(11) 99999-0000",
    blockedUser: false,
    userType: "collaborator",
    checkPassword: jest.fn(),
  } as unknown as User;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UserService,
          useValue: {
            checkUserToLogin: jest.fn(),
            getUserById: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: { sign: jest.fn().mockReturnValue("jwt-token") },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue(7),
            getOrThrow: jest.fn().mockReturnValue("secret"),
          },
        },
        {
          provide: getRepositoryToken(RefreshToken),
          useValue: repositoryMockFactory<RefreshToken>(),
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userService = module.get<UserService>(UserService);
    refreshTokenRepoMock = module.get(getRepositoryToken(RefreshToken));
  });

  beforeEach(() => jest.clearAllMocks());

  describe("validateUserByPassword", () => {
    const loginAttempt: AuthPayload = {
      email: "user@test.com",
      password: "plaintext",
    };

    it("should return token pair when credentials are valid", async () => {
      (mockUser.checkPassword as jest.Mock).mockReturnValue(true);
      jest.spyOn(userService, "checkUserToLogin").mockResolvedValue(mockUser);
      refreshTokenRepoMock.update = jest
        .fn()
        .mockResolvedValue({ affected: 1 });
      refreshTokenRepoMock.create = jest.fn().mockReturnValue({});
      refreshTokenRepoMock.save = jest.fn().mockResolvedValue({});

      const result = await service.validateUserByPassword(loginAttempt);

      expect(result).toHaveProperty("accessToken");
      expect(result).toHaveProperty("refreshToken");
      expect(result.userId).toBe(mockUser.id);
    });

    it("should throw HttpException when password is invalid", async () => {
      (mockUser.checkPassword as jest.Mock).mockReturnValue(false);
      jest.spyOn(userService, "checkUserToLogin").mockResolvedValue(mockUser);

      await expect(
        service.validateUserByPassword(loginAttempt),
      ).rejects.toThrow(HttpException);
    });

    it("should throw NotFoundException when user is not found", async () => {
      jest
        .spyOn(userService, "checkUserToLogin")
        .mockRejectedValue(
          new NotFoundException("user with this email not found"),
        );

      await expect(
        service.validateUserByPassword(loginAttempt),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe("refreshAccessToken", () => {
    it("should throw UnauthorizedException when no matching token found", async () => {
      refreshTokenRepoMock.find = jest.fn().mockResolvedValue([]);

      await expect(
        service.refreshAccessToken("invalid-token", "user-uuid"),
      ).rejects.toThrow(UnauthorizedException);
    });

    it("should throw UnauthorizedException when token is expired", async () => {
      const expiredDate = new Date(Date.now() - 1000);
      const rawToken = "raw-refresh-token";
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const bcrypt = require("bcrypt");
      const hashed = await bcrypt.hash(rawToken, 10);

      refreshTokenRepoMock.find = jest.fn().mockResolvedValue([
        {
          id: "token-uuid",
          token: hashed,
          expiresAt: expiredDate,
          userId: "user-uuid",
        },
      ]);
      refreshTokenRepoMock.update = jest
        .fn()
        .mockResolvedValue({ affected: 1 });

      await expect(
        service.refreshAccessToken(rawToken, "user-uuid"),
      ).rejects.toThrow(UnauthorizedException);

      expect(refreshTokenRepoMock.update).toHaveBeenCalledWith("token-uuid", {
        revoked: true,
        active: false,
      });
    });

    it("should return new token pair when refresh token is valid and not expired", async () => {
      const rawToken = "raw-refresh-token";
      const futureDate = new Date(Date.now() + 86400000);
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const bcrypt = require("bcrypt");
      const hashed = await bcrypt.hash(rawToken, 10);

      refreshTokenRepoMock.find = jest.fn().mockResolvedValue([
        {
          id: "token-uuid",
          token: hashed,
          expiresAt: futureDate,
          userId: "user-uuid",
        },
      ]);
      refreshTokenRepoMock.update = jest
        .fn()
        .mockResolvedValue({ affected: 1 });
      refreshTokenRepoMock.create = jest.fn().mockReturnValue({});
      refreshTokenRepoMock.save = jest.fn().mockResolvedValue({});
      jest.spyOn(userService, "getUserById").mockResolvedValue(mockUser);

      const result = await service.refreshAccessToken(rawToken, "user-uuid");

      expect(result).toHaveProperty("accessToken");
      expect(result).toHaveProperty("refreshToken");
    });
  });

  describe("validateUserByJwt", () => {
    it("should return user from jwt payload", async () => {
      jest.spyOn(userService, "getUserById").mockResolvedValue(mockUser);

      const payload: JwtPayload = {
        userId: "user-uuid",
        email: "user@test.com",
        userType: UserTypeEnum.COLLABORATOR,
      };

      const result = await service.validateUserByJwt(payload);

      expect(result).toEqual(mockUser);
      expect(userService.getUserById).toHaveBeenCalledWith("user-uuid");
    });
  });

  describe("logout", () => {
    it("should revoke all refresh tokens for the user", async () => {
      refreshTokenRepoMock.update = jest
        .fn()
        .mockResolvedValue({ affected: 2 });

      await expect(service.logout("user-uuid")).resolves.toBeUndefined();
      expect(refreshTokenRepoMock.update).toHaveBeenCalledWith(
        { userId: "user-uuid", revoked: false },
        { revoked: true, active: false },
      );
    });
  });
});
