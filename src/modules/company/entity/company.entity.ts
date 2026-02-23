import { ApiProperty } from '@nestjs/swagger';
import { BaseCollection } from '../../../common/entity/base.entity';
import { Column, Entity } from 'typeorm';

@Entity('company')
export class Company extends BaseCollection {
  @ApiProperty({
    description: 'Razão social da empresa',
    example: 'Empresa Exemplo Ltda',
  })
  @Column({ type: 'varchar' })
  name: string;

  @ApiProperty({
    description: 'CNPJ da empresa',
    example: '12.345.678/0001-90',
  })
  @Column({ type: 'varchar', unique: true })
  cnpj: string;

  @ApiProperty({
    description: 'Fuso horário da empresa',
    example: 'America/Sao_Paulo',
    default: 'America/Sao_Paulo',
  })
  @Column({ type: 'varchar', default: 'America/Sao_Paulo' })
  timezone: string;
}
