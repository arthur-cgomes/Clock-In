import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { AdjustmentRequestService } from './adjustment-request.service';
import { AdjustmentRequestController } from './adjustment-request.controller';
import { AdjustmentRequest } from './entity/adjustment-request.entity';
import { PointRecordModule } from '../point-record/point-record.module';
import { RolesGuard } from '../../common/guards/roles.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([AdjustmentRequest]),
    PassportModule.register({ defaultStrategy: 'jwt', session: false }),
    PointRecordModule,
  ],
  controllers: [AdjustmentRequestController],
  providers: [AdjustmentRequestService, RolesGuard],
  exports: [AdjustmentRequestService],
})
export class AdjustmentRequestModule {}
