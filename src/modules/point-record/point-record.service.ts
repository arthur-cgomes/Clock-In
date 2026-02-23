import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PointRecord } from './entity/point-record.entity';
import { WorkloadConfig } from './entity/workload-config.entity';
import { CreatePointRecordDto } from './dto/create-point-record.request.dto';
import { Between, FindManyOptions, Repository } from 'typeorm';
import { UserService } from '../user/user.service';
import { UpdatePointRecordDto } from './dto/update-point-record.request.dto';
import { GetAllPointRecordsResponseDto } from './dto/get-all-point-records.response.dto';
import { DailySummaryDto } from './dto/daily-summary.response.dto';
import { DateTime } from 'luxon';
import { PointRecordEnum } from './enum/point-record.enum';
import { PointRecordJustificationEnum } from './enum/point-record-justification.enum';

@Injectable()
export class PointRecordService {
  constructor(
    private readonly userService: UserService,
    @InjectRepository(PointRecord)
    private readonly pointRecordRepository: Repository<PointRecord>,
    @InjectRepository(WorkloadConfig)
    private readonly workloadConfigRepository: Repository<WorkloadConfig>,
  ) {}

  private async getTimezone(userId: string): Promise<string> {
    try {
      const user = await this.userService.getUserById(userId);
      const companyTimezone = (user as any).company?.timezone;
      return companyTimezone || 'America/Sao_Paulo';
    } catch {
      return 'America/Sao_Paulo';
    }
  }

  private async validateSequence(
    userId: string,
    newType: PointRecordEnum,
    startDate: Date,
    endDate: Date,
  ): Promise<void> {
    const todayRecords = await this.pointRecordRepository.find({
      where: { userId, dateTime: Between(startDate, endDate), active: true },
      order: { dateTime: 'ASC' },
    });

    const types = todayRecords.map((r) => r.pointRecordType);

    switch (newType) {
      case PointRecordEnum.ENTRY:
        if (types.some((t) => t === PointRecordEnum.ENTRY)) {
          throw new ConflictException('entry already registered today');
        }
        if (types.length > 0) {
          throw new ConflictException(
            'entry must be the first record of the day',
          );
        }
        break;

      case PointRecordEnum.BREAK:
        if (!types.includes(PointRecordEnum.ENTRY)) {
          throw new BadRequestException(
            'entry must be registered before break',
          );
        }
        if (types.includes(PointRecordEnum.BREAK)) {
          throw new ConflictException('break already registered today');
        }
        break;

      case PointRecordEnum.RETURN:
        if (!types.includes(PointRecordEnum.BREAK)) {
          throw new BadRequestException(
            'break must be registered before return',
          );
        }
        if (types.includes(PointRecordEnum.RETURN)) {
          throw new ConflictException('return already registered today');
        }
        break;

      case PointRecordEnum.EXIT:
        if (!types.includes(PointRecordEnum.ENTRY)) {
          throw new BadRequestException('entry must be registered before exit');
        }
        if (types.includes(PointRecordEnum.EXIT)) {
          throw new ConflictException('exit already registered today');
        }
        break;
    }
  }

  public async createPointRecord(
    createPointRecordDto: CreatePointRecordDto,
  ): Promise<PointRecord> {
    const { userId, pointRecordType } = createPointRecordDto;

    await this.userService.getUserById(userId);

    const timezone = await this.getTimezone(userId);
    const now = DateTime.now().setZone(timezone);
    const startDate = now.startOf('day').toJSDate();
    const endDate = now.endOf('day').toJSDate();

    await this.validateSequence(userId, pointRecordType, startDate, endDate);

    const newPointRecord =
      this.pointRecordRepository.create(createPointRecordDto);
    return await this.pointRecordRepository.save(newPointRecord);
  }

  public async updatePointRecordById(
    updatePointRecordDto: UpdatePointRecordDto,
  ): Promise<PointRecord> {
    await this.getPointRecordsById(updatePointRecordDto.pointRecordId);

    return await (
      await this.pointRecordRepository.preload({
        id: updatePointRecordDto.pointRecordId,
        ...updatePointRecordDto,
      })
    ).save();
  }

  public async getPointRecordsById(
    pointRecordId: string,
  ): Promise<PointRecord> {
    const pointRecord = await this.pointRecordRepository.findOne({
      where: { id: pointRecordId, active: true },
    });

    if (!pointRecord) {
      throw new NotFoundException('point record not found');
    }

    return pointRecord;
  }

  public async getAllPointrecords(
    take: number,
    skip: number,
    userId?: string,
    pointRecordType?: PointRecordEnum,
    justificationType?: PointRecordJustificationEnum,
    dateTime?: Date,
  ): Promise<GetAllPointRecordsResponseDto> {
    const conditions: FindManyOptions<PointRecord> = {
      take,
      skip,
      where: { active: true },
    };

    if (userId) {
      conditions.where = { userId, active: true };
    }

    if (pointRecordType) {
      conditions.where = { pointRecordType, active: true };
    }

    if (justificationType) {
      conditions.where = { justificationType, active: true };
    }

    if (dateTime) {
      conditions.where = { dateTime, active: true };
    }

    const [pointRecords, count] =
      await this.pointRecordRepository.findAndCount(conditions);

    if (pointRecords.length == 0) {
      return { skip: null, total: 0, pointRecords };
    }
    const over = count - Number(take) - Number(skip);
    skip = over <= 0 ? null : Number(skip) + Number(take);

    return { skip, total: count, pointRecords };
  }

  public async deletePointRecordById(pointRecordId: string): Promise<string> {
    const pointRecord = await this.getPointRecordsById(pointRecordId);

    pointRecord.deleteAt = new Date().toISOString();
    pointRecord.active = false;
    await this.pointRecordRepository.save(pointRecord);

    return 'point record deleted successfully';
  }

  public async getDailySummary(
    userId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<DailySummaryDto[]> {
    await this.userService.getUserById(userId);

    const records = await this.pointRecordRepository.find({
      where: {
        userId,
        dateTime: Between(startDate, endDate),
        active: true,
      },
      order: { dateTime: 'ASC' },
    });

    const workloadConfig = await this.workloadConfigRepository.findOne({
      where: { userId, active: true },
      order: { effectiveFrom: 'DESC' },
    });
    const defaultDailyMinutes = workloadConfig?.dailyMinutes ?? 480;

    const byDate = new Map<string, PointRecord[]>();
    for (const record of records) {
      const dateKey = new Date(record.dateTime).toISOString().split('T')[0];
      if (!byDate.has(dateKey)) byDate.set(dateKey, []);
      byDate.get(dateKey).push(record);
    }

    const summaries: DailySummaryDto[] = [];

    for (const [date, dayRecords] of byDate.entries()) {
      const getTime = (type: PointRecordEnum): Date | null =>
        dayRecords.find((r) => r.pointRecordType === type)?.dateTime ?? null;

      const entryTime = getTime(PointRecordEnum.ENTRY);
      const breakTime = getTime(PointRecordEnum.BREAK);
      const returnTime = getTime(PointRecordEnum.RETURN);
      const exitTime = getTime(PointRecordEnum.EXIT);

      let workedMinutes = 0;
      if (entryTime && exitTime) {
        const totalMs =
          new Date(exitTime).getTime() - new Date(entryTime).getTime();
        let breakMs = 0;
        if (breakTime && returnTime) {
          breakMs =
            new Date(returnTime).getTime() - new Date(breakTime).getTime();
        }
        workedMinutes = Math.round((totalMs - breakMs) / 60000);
      }

      summaries.push({
        date,
        entryTime,
        breakTime,
        returnTime,
        exitTime,
        workedMinutes,
        expectedMinutes: defaultDailyMinutes,
        balanceMinutes: workedMinutes - defaultDailyMinutes,
      });
    }

    return summaries.sort((a, b) => a.date.localeCompare(b.date));
  }

  public async getBankOfHours(
    userId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<{
    totalWorkedMinutes: number;
    totalExpectedMinutes: number;
    balanceMinutes: number;
  }> {
    const summaries = await this.getDailySummary(userId, startDate, endDate);
    const totalWorkedMinutes = summaries.reduce(
      (acc, d) => acc + d.workedMinutes,
      0,
    );
    const totalExpectedMinutes = summaries.reduce(
      (acc, d) => acc + d.expectedMinutes,
      0,
    );
    return {
      totalWorkedMinutes,
      totalExpectedMinutes,
      balanceMinutes: totalWorkedMinutes - totalExpectedMinutes,
    };
  }
}
