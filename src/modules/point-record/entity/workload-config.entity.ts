import { ApiProperty } from '@nestjs/swagger';
import { BaseCollection } from '../../../common/entity/base.entity';
import { Column, Entity, ManyToOne } from 'typeorm';
import { User } from '../../user/entity/user.entity';

@Entity('workload_config')
export class WorkloadConfig extends BaseCollection {
  @ApiProperty({ description: 'ID do usuário' })
  @Column({ type: 'varchar' })
  userId: string;

  @ApiProperty({
    description: 'Carga horária diária em minutos',
    example: 480,
    default: 480,
  })
  @Column({ type: 'int', default: 480 })
  dailyMinutes: number;

  @ApiProperty({ description: 'Data de vigência', example: '2024-01-01' })
  @Column({ type: 'date' })
  effectiveFrom: Date;

  @ApiProperty({ description: 'Usuário associado ao registro de ponto' })
  @ManyToOne(() => User)
  user: User;
}
