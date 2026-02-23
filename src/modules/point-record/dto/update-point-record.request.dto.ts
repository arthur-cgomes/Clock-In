import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import {
  PointRecordEnum,
  PointRecordJustificationEnum,
} from '../entity/point-record.entity';

export class UpdatePointRecordDto {
  @ApiProperty({
    description: 'ID of the point record to update',
    example: 'uuid-do-registro',
  })
  @IsNotEmpty()
  @IsString()
  pointRecordId: string;

  @ApiProperty({
    description: 'New type for the point record',
    enum: PointRecordEnum,
    example: PointRecordEnum.ENTRY,
  })
  @IsNotEmpty()
  @IsEnum(PointRecordEnum)
  pointRecordType: PointRecordEnum;

  @ApiProperty({
    description: 'Justification type for the update',
    enum: PointRecordJustificationEnum,
    example: PointRecordJustificationEnum.RECORD,
  })
  @IsNotEmpty()
  @IsEnum(PointRecordJustificationEnum)
  justificationType: PointRecordJustificationEnum;
}
