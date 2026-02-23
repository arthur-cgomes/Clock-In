import { ApiProperty } from '@nestjs/swagger';
import { BaseCollection } from '../../../common/entity/base.entity';
import { BeforeInsert, Column, Entity, ManyToOne } from 'typeorm';
import { User } from '../../../modules/user/entity/user.entity';
import { IsEnum } from 'class-validator';
import { PointRecordEnum } from '../enum/point-record.enum';
export { PointRecordEnum };
import { PointRecordJustificationEnum } from '../enum/point-record-justification.enum';
export { PointRecordJustificationEnum };

@Entity('point_record')
export class PointRecord extends BaseCollection {
  @ApiProperty({ enum: PointRecordEnum })
  @Column({
    type: 'enum',
    enum: PointRecordEnum,
    default: PointRecordEnum.PROHIBITED,
  })
  @IsEnum(PointRecordEnum)
  pointRecordType: PointRecordEnum;

  @ApiProperty({ enum: PointRecordJustificationEnum })
  @Column({
    type: 'enum',
    enum: PointRecordJustificationEnum,
    default: PointRecordJustificationEnum.RECORD,
  })
  @IsEnum(PointRecordJustificationEnum)
  justificationType: PointRecordJustificationEnum;

  @ApiProperty({ description: 'Data e hora do registro de ponto' })
  @Column({
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  dateTime: Date;

  @ApiProperty({ description: 'ID do usuário associado ao registro de ponto' })
  @Column({ type: 'varchar' })
  userId: string;

  @ApiProperty({ description: 'Usuário associado ao registro de ponto' })
  @ManyToOne(() => User, (user) => user.pointRecords)
  user: User;

  constructor() {
    super();
    this.dateTime = new Date();
  }

  @BeforeInsert()
  formatarDataHora() {
    const dataHoraFormatada = `${
      this.dateTime.toISOString().split('T')[0]
    } ${this.dateTime.toLocaleTimeString()}`;
    this.dateTime = new Date(dataHoraFormatada);
  }
}
