import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateUserDto {
  @ApiProperty({
    description: 'User email address',
    example: 'user@company.com',
    required: false,
  })
  @IsOptional()
  @IsString()
  email: string;

  @ApiProperty({
    description: 'Full name of the user',
    example: 'João da Silva',
    required: false,
  })
  @IsOptional()
  @IsString()
  name: string;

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
}
