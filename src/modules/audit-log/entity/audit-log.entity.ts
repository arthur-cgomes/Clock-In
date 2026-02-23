import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BaseCollection } from '../../../common/entity/base.entity';
import { Column, Entity } from 'typeorm';
import { AuditActionEnum } from '../enum/audit-action.enum';

@Entity('audit_log')
export class AuditLog extends BaseCollection {
  @ApiProperty({ description: 'Nome da entidade modificada', example: 'User' })
  @Column({ type: 'varchar' })
  entityName: string;

  @ApiProperty({ description: 'ID da entidade modificada' })
  @Column({ type: 'varchar' })
  entityId: string;

  @ApiProperty({ enum: AuditActionEnum })
  @Column({ type: 'enum', enum: AuditActionEnum })
  action: AuditActionEnum;

  @ApiPropertyOptional({ description: 'ID do usuário que realizou a ação' })
  @Column({ type: 'varchar', nullable: true })
  performedBy: string | null;

  @ApiPropertyOptional({ description: 'Valor anterior (JSON)' })
  @Column({ type: 'jsonb', nullable: true })
  oldValue: Record<string, any> | null;

  @ApiPropertyOptional({ description: 'Novo valor (JSON)' })
  @Column({ type: 'jsonb', nullable: true })
  newValue: Record<string, any> | null;
}
