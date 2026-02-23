import { ApiProperty } from '@nestjs/swagger';
import { BaseCollection } from '../../../common/entity/base.entity';
import { Column, Entity, ManyToOne } from 'typeorm';
import {
  PointRecordEnum,
  PointRecordJustificationEnum,
} from '../../point-record/entity/point-record.entity';
import { User } from '../../user/entity/user.entity';
import { PointRecord } from '../../point-record/entity/point-record.entity';
import { AdjustmentStatusEnum } from '../enum/adjustment-status.enum';

@Entity('adjustment_request')
export class AdjustmentRequest extends BaseCollection {
  @ApiProperty({ description: 'ID do registro de ponto' })
  @Column({ type: 'varchar', nullable: false })
  pointRecordId: string;

  @ApiProperty({ description: 'ID do usuário solicitante' })
  @Column({ type: 'varchar', nullable: false })
  requestedBy: string;

  @ApiProperty({ description: 'ID do aprovador' })
  @Column({ type: 'varchar', nullable: true })
  approvedBy: string | null;

  @ApiProperty({
    enum: PointRecordEnum,
    description: 'Tipo original do registro',
  })
  @Column({ type: 'enum', enum: PointRecordEnum })
  originalType: PointRecordEnum;

  @ApiProperty({ enum: PointRecordEnum, description: 'Tipo solicitado' })
  @Column({ type: 'enum', enum: PointRecordEnum })
  requestedType: PointRecordEnum;

  @ApiProperty({ enum: PointRecordJustificationEnum })
  @Column({ type: 'enum', enum: PointRecordJustificationEnum, nullable: true })
  originalJustification: PointRecordJustificationEnum | null;

  @ApiProperty({ enum: PointRecordJustificationEnum })
  @Column({ type: 'enum', enum: PointRecordJustificationEnum, nullable: true })
  requestedJustification: PointRecordJustificationEnum | null;

  @ApiProperty({
    enum: AdjustmentStatusEnum,
    default: AdjustmentStatusEnum.PENDING,
  })
  @Column({
    type: 'enum',
    enum: AdjustmentStatusEnum,
    default: AdjustmentStatusEnum.PENDING,
  })
  status: AdjustmentStatusEnum;

  @ApiProperty({ description: 'Comentário do aprovador' })
  @Column({ type: 'text', nullable: true })
  comment: string | null;

  @ApiProperty({ description: 'Data e hora da solicitação' })
  @ManyToOne(() => PointRecord)
  pointRecord: PointRecord;

  @ApiProperty({ description: 'Usuário solicitante' })
  @ManyToOne(() => User)
  requester: User;

  @ApiProperty({ description: 'Usuário aprovador' })
  @ManyToOne(() => User, { nullable: true })
  approver: User;
}
