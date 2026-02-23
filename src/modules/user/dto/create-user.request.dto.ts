import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { UserTypeEnum } from '../entity/user.entity';

export class CreateUserDto {
  @ApiProperty({
    description: 'User email address',
    example: 'user@company.com',
  })
  @IsNotEmpty()
  @IsString()
  email: string;

  @ApiProperty({
    description: 'User password (min 8 characters)',
    example: 'Senha@123',
  })
  @IsNotEmpty()
  @IsString()
  password: string;

  @ApiProperty({
    description: 'Full name of the user',
    example: 'João da Silva',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Brazilian CPF document number',
    example: '123.456.789-00',
  })
  @IsNotEmpty()
  @IsString()
  document: string;

  @ApiProperty({
    description: 'Date of birth',
    example: '1990-05-15',
    required: false,
  })
  @IsOptional()
  birthDate: Date;

  @ApiProperty({
    description: 'Phone number',
    example: '(11) 99999-8888',
    required: false,
  })
  @IsOptional()
  @IsString()
  phone: string;

  @ApiProperty({
    description: 'User role/type',
    enum: UserTypeEnum,
    example: UserTypeEnum.COLLABORATOR,
  })
  @IsEnum(UserTypeEnum)
  @IsNotEmpty()
  userType: UserTypeEnum;

  @ApiProperty({
    description: 'Company ID (UUID)',
    example: 'uuid-da-empresa',
    required: false,
  })
  @IsOptional()
  @IsString()
  companyId?: string;

  @ApiProperty({
    description: 'Team ID (UUID)',
    example: 'uuid-do-time',
    required: false,
  })
  @IsOptional()
  @IsString()
  teamId?: string;
}
