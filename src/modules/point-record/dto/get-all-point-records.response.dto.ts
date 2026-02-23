import { ApiProperty } from "@nestjs/swagger";
import { PointRecordDto } from "./point-record.response.dto";
import { PointRecord } from "../entity/point-record.entity";

export class GetAllPointRecordsResponseDto {
  @ApiProperty({ description: "Total number of records", example: 30 })
  total: number;

  @ApiProperty({
    description: "Next skip value for pagination, null if no more pages",
    example: 10,
    nullable: true,
  })
  skip: number;

  @ApiProperty({ type: PointRecordDto, isArray: true })
  pointRecords: PointRecord[];
}
