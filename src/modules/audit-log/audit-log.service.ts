import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AuditLog } from "./entity/audit-log.entity";
import { AuditLogParams } from "./interfaces/audit-log.interface";

@Injectable()
export class AuditLogService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  public async log(params: AuditLogParams): Promise<void> {
    const entry = this.auditLogRepository.create({
      entityName: params.entityName,
      entityId: params.entityId,
      action: params.action,
      performedBy: params.performedBy ?? null,
      oldValue: params.oldValue ?? null,
      newValue: params.newValue ?? null,
    });
    await this.auditLogRepository.save(entry);
  }

  public async getAuditLogs(
    take: number,
    skip: number,
    entityName?: string,
    entityId?: string,
    performedBy?: string,
  ): Promise<{ total: number; skip: number; logs: AuditLog[] }> {
    const where: any = { active: true };
    if (entityName) where.entityName = entityName;
    if (entityId) where.entityId = entityId;
    if (performedBy) where.performedBy = performedBy;

    const [logs, count] = await this.auditLogRepository.findAndCount({
      where,
      take,
      skip,
      order: { createdAt: "DESC" },
    });

    if (logs.length === 0) {
      return { skip: null, total: 0, logs };
    }

    const over = count - Number(take) - Number(skip);
    const nextSkip = over <= 0 ? null : Number(skip) + Number(take);
    return { skip: nextSkip, total: count, logs };
  }
}
