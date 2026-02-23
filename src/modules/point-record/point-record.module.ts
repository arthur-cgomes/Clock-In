import { Module } from "@nestjs/common";
import { PointRecordService } from "./point-record.service";
import { PointRecordController } from "./point-record.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PointRecord } from "./entity/point-record.entity";
import { WorkloadConfig } from "./entity/workload-config.entity";
import { PassportModule } from "@nestjs/passport";
import { UserModule } from "../user/user.module";
import { RolesGuard } from "../../common/guards/roles.guard";

@Module({
  imports: [
    TypeOrmModule.forFeature([PointRecord, WorkloadConfig]),
    UserModule,
    PassportModule.register({ defaultStrategy: "jwt", session: false }),
  ],
  controllers: [PointRecordController],
  providers: [PointRecordService, RolesGuard],
  exports: [PointRecordService],
})
export class PointRecordModule {}
