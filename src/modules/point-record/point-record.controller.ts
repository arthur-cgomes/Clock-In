import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { AuthGuard } from "@nestjs/passport";
import { PointRecordService } from "./point-record.service";
import { CreatePointRecordDto } from "./dto/create-point-record.request.dto";
import { PointRecordDto } from "./dto/point-record.response.dto";
import { UpdatePointRecordDto } from "./dto/update-point-record.request.dto";
import { GetAllPointRecordsResponseDto } from "./dto/get-all-point-records.response.dto";
import {
  PointRecordEnum,
  PointRecordJustificationEnum,
} from "./entity/point-record.entity";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { UserTypeEnum } from "../user/entity/user.entity";

@ApiBearerAuth()
@ApiTags("Point-Record")
@Controller("point-records")
export class PointRecordController {
  constructor(private readonly pointRecordService: PointRecordService) {}

  @UseGuards(AuthGuard())
  @Post()
  @ApiOperation({ summary: "Cria um novo registro de ponto" })
  @ApiCreatedResponse({ type: PointRecordDto })
  @ApiConflictResponse({
    description: "Registro inválido para a sequência de hoje",
  })
  @ApiBadRequestResponse({ description: "Dados inválidos" })
  async createPointRecord(@Body() createPointRecord: CreatePointRecordDto) {
    return await this.pointRecordService.createPointRecord(createPointRecord);
  }

  @UseGuards(AuthGuard(), RolesGuard)
  @Roles(UserTypeEnum.TEAM_ADMIN)
  @Put()
  @ApiOperation({ summary: "Atualiza um registro de ponto" })
  @ApiOkResponse({ type: PointRecordDto })
  @ApiNotFoundResponse({ description: "Registro de ponto não encontrado" })
  @ApiBadRequestResponse({ description: "Dados inválidos" })
  async updatePointRecordById(
    @Body() updatePointRecordDto: UpdatePointRecordDto,
  ) {
    return await this.pointRecordService.updatePointRecordById(
      updatePointRecordDto,
    );
  }

  @UseGuards(AuthGuard())
  @Get("summary")
  @ApiOperation({ summary: "Retorna resumo diário de horas por período" })
  @ApiQuery({ name: "userId", required: true })
  @ApiQuery({ name: "startDate", required: true, example: "2024-01-01" })
  @ApiQuery({ name: "endDate", required: true, example: "2024-01-31" })
  @ApiOkResponse({ description: "Resumo diário de horas trabalhadas" })
  async getDailySummary(
    @Query("userId") userId: string,
    @Query("startDate") startDate: string,
    @Query("endDate") endDate: string,
  ) {
    return await this.pointRecordService.getDailySummary(
      userId,
      new Date(startDate),
      new Date(endDate),
    );
  }

  @UseGuards(AuthGuard())
  @Get("bank-of-hours")
  @ApiOperation({ summary: "Retorna o banco de horas acumulado no período" })
  @ApiQuery({ name: "userId", required: true })
  @ApiQuery({ name: "startDate", required: true, example: "2024-01-01" })
  @ApiQuery({ name: "endDate", required: true, example: "2024-01-31" })
  @ApiOkResponse({ description: "Banco de horas do período" })
  async getBankOfHours(
    @Query("userId") userId: string,
    @Query("startDate") startDate: string,
    @Query("endDate") endDate: string,
  ) {
    return await this.pointRecordService.getBankOfHours(
      userId,
      new Date(startDate),
      new Date(endDate),
    );
  }

  @UseGuards(AuthGuard())
  @Get()
  @ApiOperation({ summary: "Retorna todos os registros de ponto" })
  @ApiQuery({ name: "take", required: false })
  @ApiQuery({ name: "skip", required: false })
  @ApiQuery({ name: "userId", required: false })
  @ApiQuery({ name: "pointRecordType", required: false, enum: PointRecordEnum })
  @ApiQuery({
    name: "justificationType",
    required: false,
    enum: PointRecordJustificationEnum,
  })
  @ApiQuery({ name: "dateTime", required: false })
  @ApiOkResponse({ type: GetAllPointRecordsResponseDto })
  async getAllPointrecords(
    @Query("take") take = 10,
    @Query("skip") skip = 0,
    @Query("userId") userId?: string,
    @Query("pointRecordType") pointRecordType?: PointRecordEnum,
    @Query("justificationType")
    justificationType?: PointRecordJustificationEnum,
    @Query("dateTime") dateTime?: Date,
  ) {
    return await this.pointRecordService.getAllPointrecords(
      take,
      skip,
      userId,
      pointRecordType,
      justificationType,
      dateTime,
    );
  }

  @UseGuards(AuthGuard())
  @Get(":pointRecordId")
  @ApiOperation({ summary: "Retorna o registro de ponto pelo ID" })
  @ApiOkResponse({ type: PointRecordDto })
  @ApiNotFoundResponse({ description: "Registro de ponto não encontrado" })
  async getPointRecordsById(@Param("pointRecordId") pointRecordId: string) {
    return await this.pointRecordService.getPointRecordsById(pointRecordId);
  }

  @UseGuards(AuthGuard(), RolesGuard)
  @Roles(UserTypeEnum.COMPANY_ADMIN)
  @Delete(":pointRecordId")
  @ApiOperation({ summary: "Remove o registro de ponto (soft delete)" })
  @ApiOkResponse({ type: PointRecordDto })
  @ApiNotFoundResponse({ description: "Registro de ponto não encontrado" })
  async deletePointRecordById(@Param("pointRecordId") pointRecordId: string) {
    return {
      message:
        await this.pointRecordService.deletePointRecordById(pointRecordId),
    };
  }
}
