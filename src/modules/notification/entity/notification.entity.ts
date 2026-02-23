import { ApiProperty } from '@nestjs/swagger';
import { BaseCollection } from '../../../common/entity/base.entity';
import { Column, Entity, ManyToOne } from 'typeorm';
import { User } from '../../user/entity/user.entity';
import { NotificationTypeEnum } from '../enum/notification-type';

@Entity('notification')
export class Notification extends BaseCollection {
  @ApiProperty({ description: 'ID do usuário destinatário' })
  @Column({ type: 'varchar' })
  userId: string;

  @ApiProperty({ enum: NotificationTypeEnum })
  @Column({ type: 'enum', enum: NotificationTypeEnum })
  type: NotificationTypeEnum;

  @ApiProperty({ description: 'Mensagem da notificação' })
  @Column({ type: 'varchar' })
  message: string;

  @ApiProperty({ description: 'Se a notificação foi lida', default: false })
  @Column({ type: 'bool', default: false })
  read: boolean;

  @ApiProperty({ description: 'Usuário associado a notificação' })
  @ManyToOne(() => User)
  user: User;
}
