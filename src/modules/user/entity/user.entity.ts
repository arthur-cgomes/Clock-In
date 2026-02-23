import { ApiProperty } from '@nestjs/swagger';
import { BaseCollection } from '../../../common/entity/base.entity';
import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import * as bcrypt from 'bcrypt';
import { PointRecord } from '../../../modules/point-record/entity/point-record.entity';
import { Company } from '../../company/entity/company.entity';
import { Team } from '../../team/entity/team.entity';
import { UserTypeEnum } from '../enum/user-type';
export { UserTypeEnum };

@Entity('user')
@Unique(['email', 'document'])
export class User extends BaseCollection {
  @ApiProperty({
    description: 'Email do usuário',
    example: 'email@example.com',
  })
  @Column({ type: 'varchar' })
  email: string;

  @ApiProperty({ description: 'Senha do usuário', example: 'password123' })
  @Column({ default: null, select: false })
  password: string;

  @ApiProperty({ description: 'Nome do usuário', example: 'Arthur Gomes' })
  @Column({ type: 'varchar' })
  name: string;

  @ApiProperty({
    description: 'Documento do usuário',
    example: '123.456.789-00',
  })
  @Column({ type: 'varchar', unique: true })
  document: string;

  @ApiProperty({
    description: 'Data de nascimento do usuário',
    example: '2001-01-01',
  })
  @Column({ type: 'date' })
  birthDate: Date;

  @ApiProperty({
    description: 'Telefone do usuário',
    example: '(31) 99999-9999',
  })
  @Column({ type: 'varchar' })
  phone: string;

  @ApiProperty({
    description: 'Indica se o usuário está bloqueado',
    example: false,
  })
  @Column({ type: 'bool', default: false })
  blockedUser: boolean;

  @ApiProperty({
    description: 'Tipo do usuário',
    example: UserTypeEnum.FREE_TRIAL,
  })
  @Column({
    type: 'enum',
    enum: UserTypeEnum,
    default: UserTypeEnum.FREE_TRIAL,
  })
  userType: UserTypeEnum;

  @ApiProperty({ description: 'ID da empresa', example: 'uuid' })
  @Column({ type: 'varchar', nullable: true })
  companyId: string | null;

  @ApiProperty({ description: 'ID do time', example: 'uuid' })
  @Column({ type: 'varchar', nullable: true })
  teamId: string | null;

  @ApiProperty({
    description: 'Foto do usuário',
    example: 'https://example.com/image.jpg',
  })
  @Column({ type: 'varchar', nullable: true })
  photo: string | null;

  @ApiProperty({ description: 'Registros de ponto do usuário' })
  @OneToMany(() => PointRecord, (pointRecord) => pointRecord.user)
  pointRecords: PointRecord[];

  @ApiProperty({ description: 'Empresa associada ao usuário' })
  @ManyToOne(() => Company, { nullable: true })
  company: Company;

  @ApiProperty({ description: 'Time associado ao usuário' })
  @ManyToOne(() => Team, { nullable: true })
  team: Team;

  @BeforeInsert()
  @BeforeUpdate()
  hashPassword() {
    if (
      this.password &&
      this.password !== undefined &&
      this.password !== null
    ) {
      this.password = bcrypt.hashSync(this.password, 10);
    }
  }

  checkPassword = (attempt: string) => {
    if (!this.password) return false;
    return bcrypt.compareSync(attempt, this.password);
  };

  @BeforeInsert()
  @BeforeUpdate()
  format = () => {
    if (this.phone) this.phone = this.phone.replace(/[^\d]+/g, '');
  };
}
