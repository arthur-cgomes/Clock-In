import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { OnEvent } from "@nestjs/event-emitter";
import { Notification } from "./entity/notification.entity";
import { NotificationTypeEnum } from "./enum/notification-type";

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
  ) {}

  @OnEvent("adjustment.approved")
  async handleAdjustmentApproved(payload: {
    userId: string;
    requestId: string;
  }) {
    await this.notificationRepository.save(
      this.notificationRepository.create({
        userId: payload.userId,
        type: NotificationTypeEnum.ADJUSTMENT_APPROVED,
        message: `Sua solicitação de ajuste foi aprovada.`,
        read: false,
      }),
    );
  }

  @OnEvent("adjustment.rejected")
  async handleAdjustmentRejected(payload: {
    userId: string;
    requestId: string;
    comment?: string;
  }) {
    const msg = payload.comment
      ? `Sua solicitação de ajuste foi rejeitada. Motivo: ${payload.comment}`
      : "Sua solicitação de ajuste foi rejeitada.";

    await this.notificationRepository.save(
      this.notificationRepository.create({
        userId: payload.userId,
        type: NotificationTypeEnum.ADJUSTMENT_REJECTED,
        message: msg,
        read: false,
      }),
    );
  }

  public async getUserNotifications(
    userId: string,
    take: number,
    skip: number,
  ): Promise<{
    total: number;
    skip: number;
    notifications: Notification[];
  }> {
    const [notifications, count] =
      await this.notificationRepository.findAndCount({
        where: { userId, active: true },
        order: { createdAt: "DESC" },
        take,
        skip,
      });

    if (notifications.length === 0) {
      return { skip: null, total: 0, notifications };
    }

    const over = count - Number(take) - Number(skip);
    const nextSkip = over <= 0 ? null : Number(skip) + Number(take);
    return { skip: nextSkip, total: count, notifications };
  }

  public async markAsRead(
    notificationId: string,
    userId: string,
  ): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id: notificationId, userId, active: true },
    });

    if (!notification) {
      throw new NotFoundException("notification not found");
    }

    notification.read = true;
    return await this.notificationRepository.save(notification);
  }

  public async markAllAsRead(userId: string): Promise<{ updated: number }> {
    const result = await this.notificationRepository.update(
      { userId, read: false, active: true },
      { read: true },
    );
    return { updated: result.affected ?? 0 };
  }
}
