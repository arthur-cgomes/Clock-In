import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { AuthGuard } from "@nestjs/passport";
import { AdjustmentRequestService } from "./adjustment-request.service";
import { CreateAdjustmentRequestDto } from "./dto/create-adjustment-request.dto";
import { ReviewAdjustmentRequestDto } from "./dto/review-adjustment-request.dto";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { UserTypeEnum } from "../user/entity/user.entity";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtPayload } from "../auth/interfaces/jwt-payload.interface";
import { AdjustmentStatusEnum } from "./enum/adjustment-status.enum";

@ApiBearerAuth()
@ApiTags("Adjustment-Request")
@UseGuards(AuthGuard())
@Controller("adjustment-requests")
export class AdjustmentRequestController {
  constructor(
    private readonly adjustmentRequestService: AdjustmentRequestService,
  ) {}

  @Post()
  @ApiOperation({ summary: "Cria uma solicitação de ajuste de ponto" })
  @ApiCreatedResponse({ description: "Solicitação criada com sucesso" })
  async createRequest(
    @Body() dto: CreateAdjustmentRequestDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return await this.adjustmentRequestService.createRequest(dto, user.userId);
  }

  @UseGuards(RolesGuard)
  @Roles(UserTypeEnum.TEAM_ADMIN)
  @Get()
  @ApiOperation({ summary: "Lista todas as solicitações de ajuste" })
  @ApiQuery({ name: "take", required: false })
  @ApiQuery({ name: "skip", required: false })
  @ApiQuery({ name: "status", required: false, enum: AdjustmentStatusEnum })
  @ApiOkResponse({ description: "Lista de solicitações" })
  async getAllRequests(
    @Query("take") take = 10,
    @Query("skip") skip = 0,
    @Query("status") status?: AdjustmentStatusEnum,
  ) {
    return await this.adjustmentRequestService.getAllRequests(
      take,
      skip,
      status,
    );
  }

  @UseGuards(RolesGuard)
  @Roles(UserTypeEnum.TEAM_ADMIN)
  @Get(":requestId")
  @ApiOperation({ summary: "Retorna uma solicitação pelo ID" })
  @ApiOkResponse({ description: "Solicitação encontrada" })
  @ApiNotFoundResponse({ description: "Solicitação não encontrada" })
  async getRequestById(@Param("requestId") requestId: string) {
    return await this.adjustmentRequestService.getRequestById(requestId);
  }

  @UseGuards(RolesGuard)
  @Roles(UserTypeEnum.TEAM_ADMIN)
  @Put(":requestId/approve")
  @ApiOperation({ summary: "Aprova uma solicitação de ajuste" })
  @ApiOkResponse({ description: "Solicitação aprovada" })
  async approveRequest(
    @Param("requestId") requestId: string,
    @Body() dto: ReviewAdjustmentRequestDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return await this.adjustmentRequestService.approveRequest(
      requestId,
      user.userId,
      dto,
    );
  }

  @UseGuards(RolesGuard)
  @Roles(UserTypeEnum.TEAM_ADMIN)
  @Put(":requestId/reject")
  @ApiOperation({ summary: "Rejeita uma solicitação de ajuste" })
  @ApiOkResponse({ description: "Solicitação rejeitada" })
  async rejectRequest(
    @Param("requestId") requestId: string,
    @Body() dto: ReviewAdjustmentRequestDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return await this.adjustmentRequestService.rejectRequest(
      requestId,
      user.userId,
      dto,
    );
  }
}
