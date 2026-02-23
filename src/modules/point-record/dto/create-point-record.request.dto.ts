import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsString } from "class-validator";
import { PointRecordEnum } from "../entity/point-record.entity";

export class CreatePointRecordDto {
  @ApiProperty({
    description: "ID of the user registering the point",
    example: "uuid-do-usuario",
  })
  @IsNotEmpty()
  @IsString()
  userId: string;

  @ApiProperty({
    description:
      "Type of point record. Must follow the sequence: entry → break → return → exit",
    enum: PointRecordEnum,
    example: PointRecordEnum.ENTRY,
  })
  @IsNotEmpty()
  @IsEnum(PointRecordEnum)
  pointRecordType: PointRecordEnum;
}
