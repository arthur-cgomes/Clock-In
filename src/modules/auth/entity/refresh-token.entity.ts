import { ApiProperty } from "@nestjs/swagger";
import { BaseCollection } from "../../../common/entity/base.entity";
import { Column, Entity, ManyToOne } from "typeorm";
import { User } from "../../user/entity/user.entity";

@Entity("refresh_token")
export class RefreshToken extends BaseCollection {
  @ApiProperty({ description: "ID do usuário associado ao token" })
  @Column({ type: "varchar" })
  userId: string;

  @ApiProperty({ description: "Token de atualização (refresh token)" })
  @Column({ type: "varchar", select: false })
  token: string;

  @ApiProperty({ description: "Data de expiração do token" })
  @Column({ type: "timestamp" })
  expiresAt: Date;

  @ApiProperty({ description: "Se o token foi revogado" })
  @Column({ type: "bool", default: false })
  revoked: boolean;

  @ApiProperty({ description: "Usuário associado ao token" })
  @ManyToOne(() => User)
  user: User;
}
