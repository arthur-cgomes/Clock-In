import { Test, TestingModule } from "@nestjs/testing";
import { AdjustmentRequestService } from "../adjustment-request.service";
import { getRepositoryToken } from "@nestjs/typeorm";
import {
  repositoryMockFactory,
  MockRepository,
} from "../../../common/mock/test.util";
import { AdjustmentRequest } from "../entity/adjustment-request.entity";
import { Repository } from "typeorm";
import { BadRequestException, NotFoundException } from "@nestjs/common";
import { CreateAdjustmentRequestDto } from "../dto/create-adjustment-request.dto";
import { ReviewAdjustmentRequestDto } from "../dto/review-adjustment-request.dto";
import { AdjustmentStatusEnum } from "../enum/adjustment-status.enum";
import { PointRecordService } from "../../point-record/point-record.service";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { PointRecord } from "../../point-record/entity/point-record.entity";

describe("AdjustmentRequestService", () => {
  let service: AdjustmentRequestService;
  let repositoryMock: MockRepository<Repository<AdjustmentRequest>>;
  let pointRecordService: PointRecordService;

  const pointRecord: PointRecord = {
    id: "pr-uuid",
    userId: "user-uuid",
    pointRecordType: "entry",
    justificationType: "record",
    active: true,
  } as unknown as PointRecord;

  const adjustmentRequest: AdjustmentRequest = {
    id: "req-uuid",
    pointRecordId: "pr-uuid",
    requestedBy: "user-uuid",
    originalType: "entry",
    requestedType: "break",
    status: AdjustmentStatusEnum.PENDING,
    active: true,
  } as unknown as AdjustmentRequest;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdjustmentRequestService,
        {
          provide: getRepositoryToken(AdjustmentRequest),
          useValue: repositoryMockFactory<AdjustmentRequest>(),
        },
        {
          provide: PointRecordService,
          useValue: {
            getPointRecordsById: jest.fn(),
            updatePointRecordById: jest.fn(),
          },
        },
        {
          provide: EventEmitter2,
          useValue: { emit: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<AdjustmentRequestService>(AdjustmentRequestService);
    repositoryMock = module.get(getRepositoryToken(AdjustmentRequest));
    pointRecordService = module.get<PointRecordService>(PointRecordService);
  });

  beforeEach(() => jest.clearAllMocks());

  describe("createRequest", () => {
    const dto: CreateAdjustmentRequestDto = {
      pointRecordId: "pr-uuid",
      requestedType: "break" as any,
      requestedJustification: "record" as any,
    };

    it("should create an adjustment request successfully", async () => {
      jest
        .spyOn(pointRecordService, "getPointRecordsById")
        .mockResolvedValue(pointRecord);
      repositoryMock.findOne = jest.fn().mockResolvedValue(null);
      repositoryMock.create = jest.fn().mockReturnValue(adjustmentRequest);
      repositoryMock.save = jest.fn().mockResolvedValue(adjustmentRequest);

      const result = await service.createRequest(dto, "user-uuid");

      expect(result).toEqual(adjustmentRequest);
    });

    it("should create an adjustment request without requestedJustification", async () => {
      const dtoWithoutJustification: CreateAdjustmentRequestDto = {
        pointRecordId: "pr-uuid",
        requestedType: "break" as any,
      };
      jest
        .spyOn(pointRecordService, "getPointRecordsById")
        .mockResolvedValue(pointRecord);
      repositoryMock.findOne = jest.fn().mockResolvedValue(null);
      repositoryMock.create = jest.fn().mockReturnValue(adjustmentRequest);
      repositoryMock.save = jest.fn().mockResolvedValue(adjustmentRequest);

      const result = await service.createRequest(
        dtoWithoutJustification,
        "user-uuid",
      );

      expect(result).toEqual(adjustmentRequest);
      expect(repositoryMock.create).toHaveBeenCalledWith(
        expect.objectContaining({ requestedJustification: null }),
      );
    });

    it("should throw BadRequestException when pending request already exists", async () => {
      jest
        .spyOn(pointRecordService, "getPointRecordsById")
        .mockResolvedValue(pointRecord);
      repositoryMock.findOne = jest.fn().mockResolvedValue(adjustmentRequest);

      await expect(service.createRequest(dto, "user-uuid")).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe("getRequestById", () => {
    it("should return adjustment request when found", async () => {
      repositoryMock.findOne = jest.fn().mockResolvedValue(adjustmentRequest);

      const result = await service.getRequestById("req-uuid");

      expect(result).toEqual(adjustmentRequest);
    });

    it("should throw NotFoundException when request not found", async () => {
      repositoryMock.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.getRequestById("non-existent")).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("approveRequest", () => {
    it("should approve a pending request", async () => {
      const dto: ReviewAdjustmentRequestDto = { comment: "Approved" };
      repositoryMock.findOne = jest
        .fn()
        .mockResolvedValue({ ...adjustmentRequest });
      jest
        .spyOn(pointRecordService, "getPointRecordsById")
        .mockResolvedValue(pointRecord);
      jest
        .spyOn(pointRecordService, "updatePointRecordById")
        .mockResolvedValue(pointRecord as any);
      repositoryMock.save = jest.fn().mockResolvedValue({
        ...adjustmentRequest,
        status: AdjustmentStatusEnum.APPROVED,
      });

      const result = await service.approveRequest(
        "req-uuid",
        "approver-uuid",
        dto,
      );

      expect(result.status).toBe(AdjustmentStatusEnum.APPROVED);
    });

    it("should throw BadRequestException when request already processed", async () => {
      const processed = {
        ...adjustmentRequest,
        status: AdjustmentStatusEnum.APPROVED,
      };
      repositoryMock.findOne = jest.fn().mockResolvedValue(processed);

      await expect(
        service.approveRequest("req-uuid", "approver-uuid", {}),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe("getAllRequests", () => {
    it("should return paginated requests without status filter", async () => {
      repositoryMock.findAndCount = jest
        .fn()
        .mockResolvedValue([[adjustmentRequest], 1]);

      const result = await service.getAllRequests(10, 0);

      expect(result.total).toBe(1);
      expect(result.requests).toHaveLength(1);
      expect(result.skip).toBeNull();
    });

    it("should return paginated requests with status filter", async () => {
      repositoryMock.findAndCount = jest
        .fn()
        .mockResolvedValue([[adjustmentRequest], 1]);

      const result = await service.getAllRequests(
        10,
        0,
        AdjustmentStatusEnum.PENDING,
      );

      expect(result.total).toBe(1);
      expect(repositoryMock.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: AdjustmentStatusEnum.PENDING,
          }),
        }),
      );
    });

    it("should return empty list when no requests found", async () => {
      repositoryMock.findAndCount = jest.fn().mockResolvedValue([[], 0]);

      const result = await service.getAllRequests(10, 0);

      expect(result).toStrictEqual({ skip: null, total: 0, requests: [] });
    });

    it("should return nextSkip when more records remain", async () => {
      repositoryMock.findAndCount = jest
        .fn()
        .mockResolvedValue([[adjustmentRequest], 20]);

      const result = await service.getAllRequests(5, 0);

      expect(result.skip).toBe(5);
      expect(result.total).toBe(20);
    });
  });

  describe("approveRequest (additional branches)", () => {
    it("should approve request when requestedJustification is null", async () => {
      const requestWithoutJustification = {
        ...adjustmentRequest,
        requestedJustification: null,
      };
      repositoryMock.findOne = jest
        .fn()
        .mockResolvedValue({ ...requestWithoutJustification });
      jest
        .spyOn(pointRecordService, "getPointRecordsById")
        .mockResolvedValue(pointRecord);
      jest
        .spyOn(pointRecordService, "updatePointRecordById")
        .mockResolvedValue(pointRecord as any);
      repositoryMock.save = jest.fn().mockResolvedValue({
        ...requestWithoutJustification,
        status: AdjustmentStatusEnum.APPROVED,
      });

      const result = await service.approveRequest("req-uuid", "approver-uuid", {
        comment: "OK",
      });

      expect(result.status).toBe(AdjustmentStatusEnum.APPROVED);
    });

    it("should approve request without comment (comment set to null)", async () => {
      repositoryMock.findOne = jest
        .fn()
        .mockResolvedValue({ ...adjustmentRequest });
      jest
        .spyOn(pointRecordService, "getPointRecordsById")
        .mockResolvedValue(pointRecord);
      jest
        .spyOn(pointRecordService, "updatePointRecordById")
        .mockResolvedValue(pointRecord as any);
      repositoryMock.save = jest.fn().mockResolvedValue({
        ...adjustmentRequest,
        status: AdjustmentStatusEnum.APPROVED,
        comment: null,
      });

      const result = await service.approveRequest(
        "req-uuid",
        "approver-uuid",
        {},
      );

      expect(result.status).toBe(AdjustmentStatusEnum.APPROVED);
    });

    it("should update justificationType on pointRecord when requestedJustification is set", async () => {
      const requestWithJustification = {
        ...adjustmentRequest,
        requestedJustification: "adjust_time",
      };
      repositoryMock.findOne = jest
        .fn()
        .mockResolvedValue({ ...requestWithJustification });
      jest
        .spyOn(pointRecordService, "getPointRecordsById")
        .mockResolvedValue({ ...pointRecord } as any);
      jest
        .spyOn(pointRecordService, "updatePointRecordById")
        .mockResolvedValue(pointRecord as any);
      repositoryMock.save = jest.fn().mockResolvedValue({
        ...requestWithJustification,
        status: AdjustmentStatusEnum.APPROVED,
      });

      const result = await service.approveRequest("req-uuid", "approver-uuid", {
        comment: "OK",
      });

      expect(result.status).toBe(AdjustmentStatusEnum.APPROVED);
      expect(pointRecordService.updatePointRecordById).toHaveBeenCalledWith(
        expect.objectContaining({ justificationType: "adjust_time" }),
      );
    });
  });

  describe("rejectRequest", () => {
    it("should reject a pending request", async () => {
      repositoryMock.findOne = jest
        .fn()
        .mockResolvedValue({ ...adjustmentRequest });
      repositoryMock.save = jest.fn().mockResolvedValue({
        ...adjustmentRequest,
        status: AdjustmentStatusEnum.REJECTED,
      });

      const result = await service.rejectRequest("req-uuid", "approver-uuid", {
        comment: "Rejected",
      });

      expect(result.status).toBe(AdjustmentStatusEnum.REJECTED);
    });

    it("should reject a pending request without comment", async () => {
      repositoryMock.findOne = jest
        .fn()
        .mockResolvedValue({ ...adjustmentRequest });
      repositoryMock.save = jest.fn().mockResolvedValue({
        ...adjustmentRequest,
        status: AdjustmentStatusEnum.REJECTED,
        comment: null,
      });

      const result = await service.rejectRequest(
        "req-uuid",
        "approver-uuid",
        {},
      );

      expect(result.status).toBe(AdjustmentStatusEnum.REJECTED);
    });

    it("should throw BadRequestException when request already processed", async () => {
      const processed = {
        ...adjustmentRequest,
        status: AdjustmentStatusEnum.APPROVED,
      };
      repositoryMock.findOne = jest.fn().mockResolvedValue(processed);

      await expect(
        service.rejectRequest("req-uuid", "approver-uuid", {
          comment: "reason",
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
