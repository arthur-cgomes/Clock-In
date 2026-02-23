import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, MaxLength } from "class-validator";

export class UpdateCompanyDto {
  @ApiPropertyOptional({
    description: "Company legal name",
    example: "Empresa Exemplo Ltda",
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @ApiPropertyOptional({
    description: "Company timezone (IANA format)",
    example: "America/Sao_Paulo",
  })
  @IsOptional()
  @IsString()
  timezone?: string;
}
