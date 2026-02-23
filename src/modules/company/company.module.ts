import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PassportModule } from "@nestjs/passport";
import { CompanyService } from "./company.service";
import { CompanyController } from "./company.controller";
import { Company } from "./entity/company.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([Company]),
    PassportModule.register({ defaultStrategy: "jwt", session: false }),
  ],
  controllers: [CompanyController],
  providers: [CompanyService],
  exports: [CompanyService],
})
export class CompanyModule {}
