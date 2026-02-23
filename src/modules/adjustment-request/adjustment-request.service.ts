import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AdjustmentRequest } from './entity/adjustment-request.entity';
import { CreateAdjustmentRequestDto } from './dto/create-adjustment-request.dto';
import { ReviewAdjustmentRequestDto } from './dto/review-adjustment-request.dto';
import { PointRecordService } from '../point-record/point-record.service';
import { AdjustmentStatusEnum } from './enum/adjustment-status.enum';

@Injectable()
export class AdjustmentRequestService {
  constructor(
    @InjectRepository(AdjustmentRequest)
    private readonly adjustmentRepository: Repository<AdjustmentRequest>,
    private readonly pointRecordService: PointRecordService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  public async createRequest(
    dto: CreateAdjustmentRequestDto,
    requestedBy: string,
  ): Promise<AdjustmentRequest> {
    const pointRecord = await this.pointRecordService.getPointRecordsById(
      dto.pointRecordId,
    );

    const pending = await this.adjustmentRepository.findOne({
      where: {
        pointRecordId: dto.pointRecordId,
        status: AdjustmentStatusEnum.PENDING,
        active: true,
      },
    });

    if (pending) {
      throw new BadRequestException(
        'there is already a pending request for this record',
      );
    }

    const request = this.adjustmentRepository.create({
      pointRecordId: dto.pointRecordId,
      requestedBy,
      originalType: pointRecord.pointRecordType,
      requestedType: dto.requestedType,
      originalJustification: pointRecord.justificationType,
      requestedJustification: dto.requestedJustification ?? null,
      status: AdjustmentStatusEnum.PENDING,
    });

    return await this.adjustmentRepository.save(request);
  }

  public async getAllRequests(
    take: number,
    skip: number,
    status?: AdjustmentStatusEnum,
  ): Promise<{ total: number; skip: number; requests: AdjustmentRequest[] }> {
    const where: any = { active: true };
    if (status) where.status = status;

    const [requests, count] = await this.adjustmentRepository.findAndCount({
      where,
      take,
      skip,
      order: { createdAt: 'DESC' },
    });

    if (requests.length === 0) {
      return { skip: null, total: 0, requests };
    }

    const over = count - Number(take) - Number(skip);
    const nextSkip = over <= 0 ? null : Number(skip) + Number(take);
    return { skip: nextSkip, total: count, requests };
  }

  public async getRequestById(requestId: string): Promise<AdjustmentRequest> {
    const request = await this.adjustmentRepository.findOne({
      where: { id: requestId, active: true },
    });
    if (!request) throw new NotFoundException('adjustment request not found');
    return request;
  }

  public async approveRequest(
    requestId: string,
    approvedBy: string,
    dto: ReviewAdjustmentRequestDto,
  ): Promise<AdjustmentRequest> {
    const request = await this.getRequestById(requestId);

    if (request.status !== AdjustmentStatusEnum.PENDING) {
      throw new BadRequestException('adjustment request already processed');
    }

    const pointRecord = await this.pointRecordService.getPointRecordsById(
      request.pointRecordId,
    );
    pointRecord.pointRecordType = request.requestedType;
    if (request.requestedJustification) {
      pointRecord.justificationType = request.requestedJustification;
    }
    await this.pointRecordService.updatePointRecordById({
      pointRecordId: pointRecord.id,
      pointRecordType: request.requestedType,
      justificationType:
        request.requestedJustification ?? pointRecord.justificationType,
    });

    request.status = AdjustmentStatusEnum.APPROVED;
    request.approvedBy = approvedBy;
    request.comment = dto.comment ?? null;
    const saved = await this.adjustmentRepository.save(request);

    this.eventEmitter.emit('adjustment.approved', {
      userId: request.requestedBy,
      requestId: request.id,
    });

    return saved;
  }

  public async rejectRequest(
    requestId: string,
    approvedBy: string,
    dto: ReviewAdjustmentRequestDto,
  ): Promise<AdjustmentRequest> {
    const request = await this.getRequestById(requestId);

    if (request.status !== AdjustmentStatusEnum.PENDING) {
      throw new BadRequestException('adjustment request already processed');
    }

    request.status = AdjustmentStatusEnum.REJECTED;
    request.approvedBy = approvedBy;
    request.comment = dto.comment ?? null;
    const saved = await this.adjustmentRepository.save(request);

    this.eventEmitter.emit('adjustment.rejected', {
      userId: request.requestedBy,
      requestId: request.id,
      comment: dto.comment,
    });

    return saved;
  }
}
