import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsOptional, IsUUID } from "class-validator";
import {
  PointRecordEnum,
  PointRecordJustificationEnum,
} from "../../point-record/entity/point-record.entity";

export class CreateAdjustmentRequestDto {
  @ApiProperty({
    description: "ID of the point record to be adjusted",
    example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  })
  @IsNotEmpty()
  @IsUUID()
  pointRecordId: string;

  @ApiProperty({
    description: "Desired type for the point record",
    enum: PointRecordEnum,
    example: PointRecordEnum.ENTRY,
  })
  @IsNotEmpty()
  @IsEnum(PointRecordEnum)
  requestedType: PointRecordEnum;

  @ApiPropertyOptional({
    description: "Justification type for the adjustment",
    enum: PointRecordJustificationEnum,
    example: PointRecordJustificationEnum.RECORD,
  })
  @IsOptional()
  @IsEnum(PointRecordJustificationEnum)
  requestedJustification?: PointRecordJustificationEnum;
}
