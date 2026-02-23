import { Test, TestingModule } from "@nestjs/testing";
import { PointRecordService } from "../point-record.service";
import {
  PointRecord,
  PointRecordEnum,
  PointRecordJustificationEnum,
} from "../entity/point-record.entity";
import {
  MockRepository,
  repositoryMockFactory,
} from "../../../common/mock/test.util";
import { FindManyOptions, Repository } from "typeorm";
import { getRepositoryToken } from "@nestjs/typeorm";
import { User } from "../../../modules/user/entity/user.entity";
import { UserService } from "../../../modules/user/user.service";
import { UpdatePointRecordDto } from "../dto/update-point-record.request.dto";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { CreatePointRecordDto } from "../dto/create-point-record.request.dto";
import { WorkloadConfig } from "../entity/workload-config.entity";

describe("PointRecordService", () => {
  let service: PointRecordService;
  let repositoryMock: MockRepository<Repository<PointRecord>>;
  let workloadConfigRepoMock: MockRepository<Repository<WorkloadConfig>>;
  let userService: UserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PointRecordService,
        {
          provide: getRepositoryToken(PointRecord),
          useValue: repositoryMockFactory<PointRecord>(),
        },
        UserService,
        {
          provide: getRepositoryToken(User),
          useValue: repositoryMockFactory<User>(),
        },
        {
          provide: getRepositoryToken(WorkloadConfig),
          useValue: repositoryMockFactory<WorkloadConfig>(),
        },
      ],
    }).compile();

    service = module.get<PointRecordService>(PointRecordService);
    userService = module.get<UserService>(UserService);
    repositoryMock = module.get(getRepositoryToken(PointRecord));
    workloadConfigRepoMock = module.get(getRepositoryToken(WorkloadConfig));
  });

  beforeEach(() => jest.resetAllMocks());

  const user: User = {
    email: "email@teste.com.br",
    password: "password",
    name: "name",
    document: "123.456.789-00",
    birthDate: new Date(),
    phone: "phone",
    blockedUser: false,
    userType: "free_trial",
  } as User;

  const pointRecord: PointRecord = {
    userId: "userId",
    pointRecordType: "prohibited",
    justificationType: "record",
  } as PointRecord;

  describe("createPointRecord", () => {
    it("should create a point record", async () => {
      jest.spyOn(userService, "getUserById").mockResolvedValue(user);

      jest.spyOn(repositoryMock, "find").mockResolvedValue([]);

      const createPointRecordDto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.PROHIBITED,
      };

      jest.spyOn(repositoryMock, "create").mockReturnValue({
        ...createPointRecordDto,
        id: "pointRecordId",
      });
      jest.spyOn(repositoryMock, "save").mockResolvedValue({
        ...createPointRecordDto,
        id: "pointRecordId",
      });

      const result = await service.createPointRecord(createPointRecordDto);

      expect(result).toEqual({
        ...createPointRecordDto,
        id: "pointRecordId",
      });
    });

    it("should throw ConflictException for duplicate ENTRY point record", async () => {
      jest.spyOn(userService, "getUserById").mockResolvedValue(user);

      const createPointRecordDto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.ENTRY,
      };

      jest
        .spyOn(repositoryMock, "find")
        .mockResolvedValue([
          { pointRecordType: PointRecordEnum.ENTRY } as PointRecord,
        ]);

      await expect(
        service.createPointRecord(createPointRecordDto),
      ).rejects.toThrow(ConflictException);
    });

    it("should throw NotFoundException for non-existent user", async () => {
      jest
        .spyOn(userService, "getUserById")
        .mockRejectedValue(new NotFoundException("user not found"));

      const createPointRecordDto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.PROHIBITED,
      };

      await expect(
        service.createPointRecord(createPointRecordDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe("updatePointRecordById", () => {
    const updatePointRecordDto: UpdatePointRecordDto = {
      pointRecordId: "pointRecordId",
      pointRecordType: PointRecordEnum.PROHIBITED,
      justificationType: PointRecordJustificationEnum.RECORD,
    };

    it("should successfully update a point record", async () => {
      jest.spyOn(service, "getPointRecordsById").mockResolvedValue(pointRecord);

      repositoryMock.preload = jest
        .fn()
        .mockReturnValue({ save: () => pointRecord });

      const result = await service.updatePointRecordById(updatePointRecordDto);

      expect(result).toStrictEqual(pointRecord);
      expect(repositoryMock.preload).toHaveBeenCalledWith({
        id: updatePointRecordDto.pointRecordId,
        ...updatePointRecordDto,
      });
    });
  });

  describe("getPointRecordsById", () => {
    it("should successfully get a point record by id", async () => {
      repositoryMock.findOne = jest.fn().mockReturnValue(pointRecord);

      const result = await service.getPointRecordsById(pointRecord.id);

      expect(result).toStrictEqual(pointRecord);
    });

    it("should throw the NotFoundException exception when point record id not found", async () => {
      const error = new NotFoundException("point record not found");

      repositoryMock.findOne = jest.fn();

      await expect(
        service.getPointRecordsById(pointRecord.id),
      ).rejects.toThrowError(error);
    });
  });

  describe("getAllPointrecords", () => {
    it("should successfully get all point records", async () => {
      const take = 1;
      const skip = 0;
      const conditions: FindManyOptions<PointRecord> = {
        take,
        skip,
        where: { active: true },
      };

      repositoryMock.findAndCount = jest
        .fn()
        .mockReturnValue([[pointRecord], 10]);

      const result = await service.getAllPointrecords(
        take,
        skip,
        null,
        null,
        null,
        null,
      );

      expect(result).toStrictEqual({
        skip: 1,
        total: 10,
        pointRecords: [pointRecord],
      });
      expect(repositoryMock.findAndCount).toHaveBeenCalledWith(conditions);
    });

    it("should successfully get all point record with userId", async () => {
      const userId = "userId";
      const take = 10;
      const skip = 0;
      const conditions: FindManyOptions<PointRecord> = {
        take,
        skip,
        where: { userId, active: true },
      };

      repositoryMock.findAndCount = jest
        .fn()
        .mockReturnValue([[pointRecord], 10]);

      const result = await service.getAllPointrecords(
        take,
        skip,
        userId,
        null,
        null,
        null,
      );

      expect(result).toStrictEqual({
        skip: null,
        total: 10,
        pointRecords: [pointRecord],
      });
      expect(repositoryMock.findAndCount).toHaveBeenCalledWith(conditions);
    });

    it("should successfully get all point record with pointRecordType", async () => {
      const pointRecordType = PointRecordEnum.PROHIBITED;
      const take = 10;
      const skip = 0;
      const conditions: FindManyOptions<PointRecord> = {
        take,
        skip,
        where: { pointRecordType, active: true },
      };

      repositoryMock.findAndCount = jest
        .fn()
        .mockReturnValue([[pointRecord], 10]);

      const result = await service.getAllPointrecords(
        take,
        skip,
        null,
        pointRecordType,
        null,
        null,
      );

      expect(result).toStrictEqual({
        skip: null,
        total: 10,
        pointRecords: [pointRecord],
      });
      expect(repositoryMock.findAndCount).toHaveBeenCalledWith(conditions);
    });

    it("should successfully get all point record with justificationType", async () => {
      const justificationType = PointRecordJustificationEnum.RECORD;
      const take = 10;
      const skip = 0;
      const conditions: FindManyOptions<PointRecord> = {
        take,
        skip,
        where: { justificationType, active: true },
      };

      repositoryMock.findAndCount = jest
        .fn()
        .mockReturnValue([[pointRecord], 10]);

      const result = await service.getAllPointrecords(
        take,
        skip,
        null,
        null,
        justificationType,
        null,
      );

      expect(result).toStrictEqual({
        skip: null,
        total: 10,
        pointRecords: [pointRecord],
      });
      expect(repositoryMock.findAndCount).toHaveBeenCalledWith(conditions);
    });

    it("should successfully get all point record with dateTime", async () => {
      const dateTime = new Date();
      const take = 10;
      const skip = 0;
      const conditions: FindManyOptions<PointRecord> = {
        take,
        skip,
        where: { dateTime, active: true },
      };

      repositoryMock.findAndCount = jest
        .fn()
        .mockReturnValue([[pointRecord], 10]);

      const result = await service.getAllPointrecords(
        take,
        skip,
        null,
        null,
        null,
        dateTime,
      );

      expect(result).toStrictEqual({
        skip: null,
        total: 10,
        pointRecords: [pointRecord],
      });
      expect(repositoryMock.findAndCount).toHaveBeenCalledWith(conditions);
    });

    it("should successfully return an empty list of point records", async () => {
      const take = 10;
      const skip = 0;
      const conditions: FindManyOptions<PointRecord> = {
        take,
        skip,
        where: { active: true },
      };

      repositoryMock.findAndCount = jest.fn().mockReturnValue([[], 0]);

      const result = await service.getAllPointrecords(
        take,
        skip,
        null,
        null,
        null,
        null,
      );

      expect(result).toStrictEqual({
        skip: null,
        total: 0,
        pointRecords: [],
      });
      expect(repositoryMock.findAndCount).toHaveBeenCalledWith(conditions);
    });
  });

  describe("deletePointRecordById", () => {
    it("should successfully delete a point record by id", async () => {
      jest.spyOn(service, "getPointRecordsById").mockResolvedValue(pointRecord);

      repositoryMock.remove = jest.fn();

      const result = await service.deletePointRecordById(pointRecord.id);

      expect(result).toStrictEqual("point record deleted successfully");
    });
  });

  describe("createPointRecord (validateSequence branches)", () => {
    it("should throw ConflictException when entry is not the first record of the day", async () => {
      jest.spyOn(userService, "getUserById").mockResolvedValue(user);

      jest
        .spyOn(repositoryMock, "find")
        .mockResolvedValue([
          { pointRecordType: PointRecordEnum.PROHIBITED } as PointRecord,
        ]);

      const dto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.ENTRY,
      };

      await expect(service.createPointRecord(dto)).rejects.toThrow(
        ConflictException,
      );
    });

    it("should throw BadRequestException when break registered before entry", async () => {
      jest.spyOn(userService, "getUserById").mockResolvedValue(user);

      jest.spyOn(repositoryMock, "find").mockResolvedValue([]);

      const dto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.BREAK,
      };

      await expect(service.createPointRecord(dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it("should throw ConflictException when break already registered", async () => {
      jest.spyOn(userService, "getUserById").mockResolvedValue(user);

      jest
        .spyOn(repositoryMock, "find")
        .mockResolvedValue([
          { pointRecordType: PointRecordEnum.ENTRY } as PointRecord,
          { pointRecordType: PointRecordEnum.BREAK } as PointRecord,
        ]);

      const dto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.BREAK,
      };

      await expect(service.createPointRecord(dto)).rejects.toThrow(
        ConflictException,
      );
    });

    it("should throw BadRequestException when return registered before break", async () => {
      jest.spyOn(userService, "getUserById").mockResolvedValue(user);

      jest
        .spyOn(repositoryMock, "find")
        .mockResolvedValue([
          { pointRecordType: PointRecordEnum.ENTRY } as PointRecord,
        ]);

      const dto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.RETURN,
      };

      await expect(service.createPointRecord(dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it("should throw ConflictException when return already registered", async () => {
      jest.spyOn(userService, "getUserById").mockResolvedValue(user);

      jest
        .spyOn(repositoryMock, "find")
        .mockResolvedValue([
          { pointRecordType: PointRecordEnum.ENTRY } as PointRecord,
          { pointRecordType: PointRecordEnum.BREAK } as PointRecord,
          { pointRecordType: PointRecordEnum.RETURN } as PointRecord,
        ]);

      const dto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.RETURN,
      };

      await expect(service.createPointRecord(dto)).rejects.toThrow(
        ConflictException,
      );
    });

    it("should throw BadRequestException when exit registered before entry", async () => {
      jest.spyOn(userService, "getUserById").mockResolvedValue(user);

      jest.spyOn(repositoryMock, "find").mockResolvedValue([]);

      const dto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.EXIT,
      };

      await expect(service.createPointRecord(dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it("should throw ConflictException when exit already registered", async () => {
      jest.spyOn(userService, "getUserById").mockResolvedValue(user);

      jest
        .spyOn(repositoryMock, "find")
        .mockResolvedValue([
          { pointRecordType: PointRecordEnum.ENTRY } as PointRecord,
          { pointRecordType: PointRecordEnum.EXIT } as PointRecord,
        ]);

      const dto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.EXIT,
      };

      await expect(service.createPointRecord(dto)).rejects.toThrow(
        ConflictException,
      );
    });

    it("should create ENTRY record successfully when no prior records exist", async () => {
      jest.spyOn(userService, "getUserById").mockResolvedValue(user);
      jest.spyOn(repositoryMock, "find").mockResolvedValue([]);

      const dto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.ENTRY,
      };

      jest
        .spyOn(repositoryMock, "create")
        .mockReturnValue({ ...dto, id: "id1" });
      jest
        .spyOn(repositoryMock, "save")
        .mockResolvedValue({ ...dto, id: "id1" });

      const result = await service.createPointRecord(dto);
      expect(result).toHaveProperty("id", "id1");
    });

    it("should create BREAK record successfully when entry exists", async () => {
      jest.spyOn(userService, "getUserById").mockResolvedValue(user);
      jest
        .spyOn(repositoryMock, "find")
        .mockResolvedValue([
          { pointRecordType: PointRecordEnum.ENTRY } as PointRecord,
        ]);

      const dto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.BREAK,
      };

      jest
        .spyOn(repositoryMock, "create")
        .mockReturnValue({ ...dto, id: "id2" });
      jest
        .spyOn(repositoryMock, "save")
        .mockResolvedValue({ ...dto, id: "id2" });

      const result = await service.createPointRecord(dto);
      expect(result).toHaveProperty("id", "id2");
    });

    it("should create RETURN record successfully when break exists", async () => {
      jest.spyOn(userService, "getUserById").mockResolvedValue(user);
      jest
        .spyOn(repositoryMock, "find")
        .mockResolvedValue([
          { pointRecordType: PointRecordEnum.ENTRY } as PointRecord,
          { pointRecordType: PointRecordEnum.BREAK } as PointRecord,
        ]);

      const dto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.RETURN,
      };

      jest
        .spyOn(repositoryMock, "create")
        .mockReturnValue({ ...dto, id: "id3" });
      jest
        .spyOn(repositoryMock, "save")
        .mockResolvedValue({ ...dto, id: "id3" });

      const result = await service.createPointRecord(dto);
      expect(result).toHaveProperty("id", "id3");
    });

    it("should create EXIT record successfully when entry exists and no exit yet", async () => {
      jest.spyOn(userService, "getUserById").mockResolvedValue(user);
      jest
        .spyOn(repositoryMock, "find")
        .mockResolvedValue([
          { pointRecordType: PointRecordEnum.ENTRY } as PointRecord,
        ]);

      const dto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.EXIT,
      };

      jest
        .spyOn(repositoryMock, "create")
        .mockReturnValue({ ...dto, id: "id4" });
      jest
        .spyOn(repositoryMock, "save")
        .mockResolvedValue({ ...dto, id: "id4" });

      const result = await service.createPointRecord(dto);
      expect(result).toHaveProperty("id", "id4");
    });

    it("should fall back to default timezone when company timezone is missing", async () => {
      const userWithoutCompany = { ...user, company: null };
      jest
        .spyOn(userService, "getUserById")
        .mockResolvedValue(userWithoutCompany as any);

      jest.spyOn(repositoryMock, "find").mockResolvedValue([]);

      const dto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.PROHIBITED,
      };

      jest.spyOn(repositoryMock, "create").mockReturnValue({
        ...dto,
        id: "pointRecordId",
      });
      jest.spyOn(repositoryMock, "save").mockResolvedValue({
        ...dto,
        id: "pointRecordId",
      });

      const result = await service.createPointRecord(dto);
      expect(result).toHaveProperty("id", "pointRecordId");
    });

    it("should fall back to default timezone when getTimezone throws internally", async () => {
      jest
        .spyOn(userService, "getUserById")
        .mockResolvedValueOnce(user)
        .mockRejectedValueOnce(new NotFoundException("user not found"));

      jest.spyOn(repositoryMock, "find").mockResolvedValue([]);

      const dto: CreatePointRecordDto = {
        userId: "userId",
        pointRecordType: PointRecordEnum.PROHIBITED,
      };

      jest.spyOn(repositoryMock, "create").mockReturnValue({
        ...dto,
        id: "pointRecordId",
      });
      jest.spyOn(repositoryMock, "save").mockResolvedValue({
        ...dto,
        id: "pointRecordId",
      });

      const result = await service.createPointRecord(dto);
      expect(result).toHaveProperty("id", "pointRecordId");
    });
  });

  describe("getDailySummary", () => {
    it("should return daily summary with worked minutes including break", async () => {
      const entryTime = new Date("2024-01-15T08:00:00.000Z");
      const breakTime = new Date("2024-01-15T12:00:00.000Z");
      const returnTime = new Date("2024-01-15T13:00:00.000Z");
      const exitTime = new Date("2024-01-15T17:00:00.000Z");

      jest.spyOn(userService, "getUserById").mockResolvedValue(user);
      jest.spyOn(repositoryMock, "find").mockResolvedValue([
        {
          dateTime: entryTime,
          pointRecordType: PointRecordEnum.ENTRY,
        } as PointRecord,
        {
          dateTime: breakTime,
          pointRecordType: PointRecordEnum.BREAK,
        } as PointRecord,
        {
          dateTime: returnTime,
          pointRecordType: PointRecordEnum.RETURN,
        } as PointRecord,
        {
          dateTime: exitTime,
          pointRecordType: PointRecordEnum.EXIT,
        } as PointRecord,
      ]);
      jest.spyOn(workloadConfigRepoMock, "findOne").mockResolvedValue({
        dailyMinutes: 480,
      } as WorkloadConfig);

      const result = await service.getDailySummary(
        "userId",
        new Date("2024-01-15T00:00:00.000Z"),
        new Date("2024-01-15T23:59:59.000Z"),
      );

      expect(result).toHaveLength(1);
      expect(result[0].workedMinutes).toBeGreaterThan(0);
      expect(result[0].expectedMinutes).toBe(480);
    });

    it("should use default 480 minutes when no workload config found", async () => {
      const entryTime = new Date("2024-01-15T08:00:00.000Z");
      const exitTime = new Date("2024-01-15T17:00:00.000Z");

      jest.spyOn(userService, "getUserById").mockResolvedValue(user);
      jest.spyOn(repositoryMock, "find").mockResolvedValue([
        {
          dateTime: entryTime,
          pointRecordType: PointRecordEnum.ENTRY,
        } as PointRecord,
        {
          dateTime: exitTime,
          pointRecordType: PointRecordEnum.EXIT,
        } as PointRecord,
      ]);
      jest.spyOn(workloadConfigRepoMock, "findOne").mockResolvedValue(null);

      const result = await service.getDailySummary(
        "userId",
        new Date("2024-01-15T00:00:00.000Z"),
        new Date("2024-01-15T23:59:59.000Z"),
      );

      expect(result).toHaveLength(1);
      expect(result[0].expectedMinutes).toBe(480);
    });

    it("should return empty array when no records found", async () => {
      jest.spyOn(userService, "getUserById").mockResolvedValue(user);
      jest.spyOn(repositoryMock, "find").mockResolvedValue([]);
      jest.spyOn(workloadConfigRepoMock, "findOne").mockResolvedValue(null);

      const result = await service.getDailySummary(
        "userId",
        new Date("2024-01-15T00:00:00.000Z"),
        new Date("2024-01-15T23:59:59.000Z"),
      );

      expect(result).toHaveLength(0);
    });

    it("should sort summaries across multiple days", async () => {
      const day1Entry = new Date("2024-01-16T08:00:00.000Z");
      const day1Exit = new Date("2024-01-16T17:00:00.000Z");
      const day2Entry = new Date("2024-01-15T08:00:00.000Z");
      const day2Exit = new Date("2024-01-15T17:00:00.000Z");

      jest.spyOn(userService, "getUserById").mockResolvedValue(user);
      jest.spyOn(repositoryMock, "find").mockResolvedValue([
        {
          dateTime: day1Entry,
          pointRecordType: PointRecordEnum.ENTRY,
        } as PointRecord,
        {
          dateTime: day1Exit,
          pointRecordType: PointRecordEnum.EXIT,
        } as PointRecord,
        {
          dateTime: day2Entry,
          pointRecordType: PointRecordEnum.ENTRY,
        } as PointRecord,
        {
          dateTime: day2Exit,
          pointRecordType: PointRecordEnum.EXIT,
        } as PointRecord,
      ]);
      jest.spyOn(workloadConfigRepoMock, "findOne").mockResolvedValue(null);

      const result = await service.getDailySummary(
        "userId",
        new Date("2024-01-15T00:00:00.000Z"),
        new Date("2024-01-16T23:59:59.000Z"),
      );

      expect(result).toHaveLength(2);
      expect(result[0].date < result[1].date).toBe(true);
    });
  });

  describe("getBankOfHours", () => {
    it("should return aggregated bank of hours from daily summaries", async () => {
      jest.spyOn(service, "getDailySummary").mockResolvedValue([
        {
          date: "2024-01-15",
          workedMinutes: 480,
          expectedMinutes: 480,
          balanceMinutes: 0,
          entryTime: null,
          breakTime: null,
          returnTime: null,
          exitTime: null,
        },
        {
          date: "2024-01-16",
          workedMinutes: 450,
          expectedMinutes: 480,
          balanceMinutes: -30,
          entryTime: null,
          breakTime: null,
          returnTime: null,
          exitTime: null,
        },
      ]);

      const result = await service.getBankOfHours(
        "userId",
        new Date("2024-01-15"),
        new Date("2024-01-16"),
      );

      expect(result.totalWorkedMinutes).toBe(930);
      expect(result.totalExpectedMinutes).toBe(960);
      expect(result.balanceMinutes).toBe(-30);
    });
  });
});
