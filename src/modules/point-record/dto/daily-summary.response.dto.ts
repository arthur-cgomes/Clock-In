import { ApiProperty } from '@nestjs/swagger';

export class DailySummaryDto {
  @ApiProperty({
    description: 'Date in YYYY-MM-DD format',
    example: '2024-01-15',
  })
  date: string;

  @ApiProperty({
    description: 'Time of entry record',
    example: '2024-01-15T08:00:00.000Z',
    nullable: true,
  })
  entryTime: Date | null;

  @ApiProperty({
    description: 'Time of break record',
    example: '2024-01-15T12:00:00.000Z',
    nullable: true,
  })
  breakTime: Date | null;

  @ApiProperty({
    description: 'Time of return record',
    example: '2024-01-15T13:00:00.000Z',
    nullable: true,
  })
  returnTime: Date | null;

  @ApiProperty({
    description: 'Time of exit record',
    example: '2024-01-15T17:00:00.000Z',
    nullable: true,
  })
  exitTime: Date | null;

  @ApiProperty({
    description: 'Total minutes worked (exit - entry - break duration)',
    example: 480,
  })
  workedMinutes: number;

  @ApiProperty({
    description: 'Expected minutes based on workload config (default: 480)',
    example: 480,
  })
  expectedMinutes: number;

  @ApiProperty({
    description: 'Balance in minutes (workedMinutes - expectedMinutes)',
    example: 0,
  })
  balanceMinutes: number;
}
