import { Controller, Get, Param, Put, Query, UseGuards } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { AuthGuard } from "@nestjs/passport";
import { NotificationService } from "./notification.service";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtPayload } from "../auth/interfaces/jwt-payload.interface";

@ApiBearerAuth()
@ApiTags("Notification")
@UseGuards(AuthGuard())
@Controller("notifications")
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  @ApiOperation({ summary: "Lista as notificações do usuário logado" })
  @ApiQuery({ name: "take", required: false })
  @ApiQuery({ name: "skip", required: false })
  @ApiOkResponse({ description: "Lista de notificações" })
  async getMyNotifications(
    @CurrentUser() user: JwtPayload,
    @Query("take") take = 10,
    @Query("skip") skip = 0,
  ) {
    return await this.notificationService.getUserNotifications(
      user.userId,
      take,
      skip,
    );
  }

  @Put("read-all")
  @ApiOperation({
    summary: "Marca todas as notificações do usuário como lidas",
  })
  @ApiOkResponse({ description: "Notificações marcadas como lidas" })
  async markAllAsRead(@CurrentUser() user: JwtPayload) {
    return await this.notificationService.markAllAsRead(user.userId);
  }

  @Put(":notificationId/read")
  @ApiOperation({ summary: "Marca uma notificação como lida" })
  @ApiOkResponse({ description: "Notificação marcada como lida" })
  @ApiNotFoundResponse({ description: "Notificação não encontrada" })
  async markAsRead(
    @Param("notificationId") notificationId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return await this.notificationService.markAsRead(
      notificationId,
      user.userId,
    );
  }
}
