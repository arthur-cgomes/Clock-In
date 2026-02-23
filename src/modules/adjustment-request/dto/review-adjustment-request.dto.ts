import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, MaxLength } from "class-validator";

export class ReviewAdjustmentRequestDto {
  @ApiPropertyOptional({
    description: "Reviewer comment explaining the decision",
    example: "Approved — record confirmed by supervisor",
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  comment?: string;
}
