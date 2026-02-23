import { ApiProperty } from '@nestjs/swagger';
import { BaseCollection } from '../../../common/entity/base.entity';
import { Column, Entity, JoinTable, ManyToMany, ManyToOne } from 'typeorm';
import { Company } from '../../company/entity/company.entity';
import { User } from '../../user/entity/user.entity';

@Entity('team')
export class Team extends BaseCollection {
  @ApiProperty({
    description: 'Nome do time',
    example: 'Equipe de Desenvolvimento',
  })
  @Column({ type: 'varchar' })
  name: string;

  @ApiProperty({ description: 'ID da empresa', example: 'uuid' })
  @Column({ type: 'varchar' })
  companyId: string;

  @ApiProperty({ description: 'Empresa associada ao time' })
  @ManyToOne(() => Company)
  company: Company;

  @ApiProperty({ description: 'Usuários associados ao time' })
  @ManyToMany(() => User)
  @JoinTable({ name: 'team_users_user' })
  users: User[];
}
