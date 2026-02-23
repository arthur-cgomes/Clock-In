import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsEnum, IsNotEmpty } from "class-validator";
import { UserTypeEnum } from "../entity/user.entity";

export class UpdateUserTypeDto {
  @ApiProperty({
    description: "List of user IDs to update",
    example: ["uuid-1", "uuid-2"],
    type: [String],
  })
  @IsNotEmpty()
  @IsArray()
  userIds: string[];

  @ApiProperty({
    description: "New role/type to assign",
    enum: UserTypeEnum,
    example: UserTypeEnum.COLLABORATOR,
  })
  @IsNotEmpty()
  @IsEnum(UserTypeEnum)
  userType: UserTypeEnum;
}
