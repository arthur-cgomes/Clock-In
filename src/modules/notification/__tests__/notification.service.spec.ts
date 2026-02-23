import { Test, TestingModule } from '@nestjs/testing';
import { NotificationService } from '../notification.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  repositoryMockFactory,
  MockRepository,
} from '../../../common/mock/test.util';
import { Notification } from '../entity/notification.entity';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';

describe('NotificationService', () => {
  let service: NotificationService;
  let repositoryMock: MockRepository<Repository<Notification>>;

  const notification: Notification = {
    id: 'notif-uuid',
    userId: 'user-uuid',
    type: 'adjustment_approved',
    message: 'Your adjustment request was approved.',
    read: false,
    active: true,
  } as unknown as Notification;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationService,
        {
          provide: getRepositoryToken(Notification),
          useValue: repositoryMockFactory<Notification>(),
        },
      ],
    }).compile();

    service = module.get<NotificationService>(NotificationService);
    repositoryMock = module.get(getRepositoryToken(Notification));
  });

  beforeEach(() => jest.clearAllMocks());

  describe('getUserNotifications', () => {
    it('should return paginated notifications for a user', async () => {
      repositoryMock.findAndCount = jest
        .fn()
        .mockResolvedValue([[notification], 1]);

      const result = await service.getUserNotifications('user-uuid', 10, 0);

      expect(result.total).toBe(1);
      expect(result.notifications).toHaveLength(1);
    });

    it('should return empty list when no notifications found', async () => {
      repositoryMock.findAndCount = jest.fn().mockResolvedValue([[], 0]);

      const result = await service.getUserNotifications('user-uuid', 10, 0);

      expect(result).toStrictEqual({ skip: null, total: 0, notifications: [] });
    });
  });

  describe('markAsRead', () => {
    it('should mark notification as read', async () => {
      repositoryMock.findOne = jest.fn().mockResolvedValue({ ...notification });
      repositoryMock.save = jest
        .fn()
        .mockResolvedValue({ ...notification, read: true });

      const result = await service.markAsRead('notif-uuid', 'user-uuid');

      expect(result.read).toBe(true);
    });

    it('should throw NotFoundException when notification not found', async () => {
      repositoryMock.findOne = jest.fn().mockResolvedValue(null);

      await expect(
        service.markAsRead('non-existent', 'user-uuid'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all notifications as read and return count', async () => {
      repositoryMock.update = jest.fn().mockResolvedValue({ affected: 3 });

      const result = await service.markAllAsRead('user-uuid');

      expect(result).toStrictEqual({ updated: 3 });
    });

    it('should return 0 when affected is undefined', async () => {
      repositoryMock.update = jest
        .fn()
        .mockResolvedValue({ affected: undefined });

      const result = await service.markAllAsRead('user-uuid');

      expect(result).toStrictEqual({ updated: 0 });
    });
  });

  describe('getUserNotifications (pagination)', () => {
    it('should return nextSkip when more records remain', async () => {
      repositoryMock.findAndCount = jest
        .fn()
        .mockResolvedValue([[notification], 20]);

      const result = await service.getUserNotifications('user-uuid', 5, 0);

      expect(result.skip).toBe(5);
      expect(result.total).toBe(20);
    });
  });

  describe('handleAdjustmentApproved', () => {
    it('should create an approval notification for the user', async () => {
      const approvedNotification = {
        ...notification,
        type: 'adjustment_approved',
      };
      repositoryMock.create = jest.fn().mockReturnValue(approvedNotification);
      repositoryMock.save = jest.fn().mockResolvedValue(approvedNotification);

      await service.handleAdjustmentApproved({
        userId: 'user-uuid',
        requestId: 'req-uuid',
      });

      expect(repositoryMock.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-uuid',
          type: 'adjustment_approved',
          read: false,
        }),
      );
      expect(repositoryMock.save).toHaveBeenCalled();
    });
  });

  describe('handleAdjustmentRejected', () => {
    it('should create a rejection notification without comment', async () => {
      const rejectedNotification = {
        ...notification,
        type: 'adjustment_rejected',
        message: 'Sua solicitação de ajuste foi rejeitada.',
      };
      repositoryMock.create = jest.fn().mockReturnValue(rejectedNotification);
      repositoryMock.save = jest.fn().mockResolvedValue(rejectedNotification);

      await service.handleAdjustmentRejected({
        userId: 'user-uuid',
        requestId: 'req-uuid',
      });

      expect(repositoryMock.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-uuid',
          type: 'adjustment_rejected',
          read: false,
        }),
      );
      expect(repositoryMock.save).toHaveBeenCalled();
    });

    it('should create a rejection notification with comment', async () => {
      const rejectedWithComment = {
        ...notification,
        type: 'adjustment_rejected',
        message:
          'Sua solicitação de ajuste foi rejeitada. Motivo: Incorrect data',
      };
      repositoryMock.create = jest.fn().mockReturnValue(rejectedWithComment);
      repositoryMock.save = jest.fn().mockResolvedValue(rejectedWithComment);

      await service.handleAdjustmentRejected({
        userId: 'user-uuid',
        requestId: 'req-uuid',
        comment: 'Incorrect data',
      });

      expect(repositoryMock.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-uuid',
          type: 'adjustment_rejected',
          read: false,
        }),
      );
      expect(repositoryMock.save).toHaveBeenCalled();
    });
  });
});
