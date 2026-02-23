import { Test, TestingModule } from "@nestjs/testing";
import { AuditLogService } from "../audit-log.service";
import { getRepositoryToken } from "@nestjs/typeorm";
import {
  repositoryMockFactory,
  MockRepository,
} from "../../../common/mock/test.util";
import { AuditLog } from "../entity/audit-log.entity";
import { Repository } from "typeorm";
import { AuditLogParams } from "../interfaces/audit-log.interface";
import { AuditActionEnum } from "../enum/audit-action.enum";

describe("AuditLogService", () => {
  let service: AuditLogService;
  let repositoryMock: MockRepository<Repository<AuditLog>>;

  const auditLog: AuditLog = {
    id: "log-uuid",
    entityName: "User",
    entityId: "user-uuid",
    action: AuditActionEnum.UPDATE,
    performedBy: "admin-uuid",
    oldValue: null,
    newValue: null,
    active: true,
  } as unknown as AuditLog;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditLogService,
        {
          provide: getRepositoryToken(AuditLog),
          useValue: repositoryMockFactory<AuditLog>(),
        },
      ],
    }).compile();

    service = module.get<AuditLogService>(AuditLogService);
    repositoryMock = module.get(getRepositoryToken(AuditLog));
  });

  beforeEach(() => jest.clearAllMocks());

  describe("log", () => {
    it("should create and save an audit log entry", async () => {
      const params: AuditLogParams = {
        entityName: "User",
        entityId: "user-uuid",
        action: AuditActionEnum.UPDATE,
        performedBy: "admin-uuid",
      };

      repositoryMock.create = jest.fn().mockReturnValue(auditLog);
      repositoryMock.save = jest.fn().mockResolvedValue(auditLog);

      await expect(service.log(params)).resolves.toBeUndefined();
      expect(repositoryMock.save).toHaveBeenCalled();
    });
  });

  describe("getAuditLogs", () => {
    it("should return paginated audit logs", async () => {
      repositoryMock.findAndCount = jest
        .fn()
        .mockResolvedValue([[auditLog], 1]);

      const result = await service.getAuditLogs(10, 0);

      expect(result.total).toBe(1);
      expect(result.logs).toHaveLength(1);
    });

    it("should return empty list when no logs found", async () => {
      repositoryMock.findAndCount = jest.fn().mockResolvedValue([[], 0]);

      const result = await service.getAuditLogs(10, 0);

      expect(result).toStrictEqual({ skip: null, total: 0, logs: [] });
    });

    it("should filter by entityName when provided", async () => {
      repositoryMock.findAndCount = jest
        .fn()
        .mockResolvedValue([[auditLog], 1]);

      const result = await service.getAuditLogs(10, 0, "User");

      expect(result.total).toBe(1);
      expect(repositoryMock.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ entityName: "User" }),
        }),
      );
    });

    it("should filter by entityId when provided", async () => {
      repositoryMock.findAndCount = jest
        .fn()
        .mockResolvedValue([[auditLog], 1]);

      const result = await service.getAuditLogs(10, 0, undefined, "user-uuid");

      expect(result.total).toBe(1);
      expect(repositoryMock.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ entityId: "user-uuid" }),
        }),
      );
    });

    it("should filter by performedBy when provided", async () => {
      repositoryMock.findAndCount = jest
        .fn()
        .mockResolvedValue([[auditLog], 1]);

      const result = await service.getAuditLogs(
        10,
        0,
        undefined,
        undefined,
        "admin-uuid",
      );

      expect(result.total).toBe(1);
      expect(repositoryMock.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ performedBy: "admin-uuid" }),
        }),
      );
    });

    it("should return nextSkip when more records remain", async () => {
      repositoryMock.findAndCount = jest
        .fn()
        .mockResolvedValue([[auditLog], 20]);

      const result = await service.getAuditLogs(5, 0);

      expect(result.skip).toBe(5);
      expect(result.total).toBe(20);
    });
  });

  describe("log (additional branches)", () => {
    it("should create audit log with null performedBy when not provided", async () => {
      const params: AuditLogParams = {
        entityName: "User",
        entityId: "user-uuid",
        action: AuditActionEnum.UPDATE,
      };

      repositoryMock.create = jest
        .fn()
        .mockReturnValue({ ...auditLog, performedBy: null });
      repositoryMock.save = jest
        .fn()
        .mockResolvedValue({ ...auditLog, performedBy: null });

      await expect(service.log(params)).resolves.toBeUndefined();
      expect(repositoryMock.create).toHaveBeenCalledWith(
        expect.objectContaining({ performedBy: null }),
      );
    });
  });
});
