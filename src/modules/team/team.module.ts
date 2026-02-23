import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PassportModule } from "@nestjs/passport";
import { TeamService } from "./team.service";
import { TeamController } from "./team.controller";
import { Team } from "./entity/team.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([Team]),
    PassportModule.register({ defaultStrategy: "jwt", session: false }),
  ],
  controllers: [TeamController],
  providers: [TeamService],
  exports: [TeamService],
})
export class TeamModule {}
