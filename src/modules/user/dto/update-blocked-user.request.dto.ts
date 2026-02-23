import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsBoolean, IsNotEmpty } from "class-validator";

export class UpdateBlockedUserDto {
  @ApiProperty({
    description: "List of user IDs to update",
    example: ["uuid-1", "uuid-2"],
    type: [String],
  })
  @IsNotEmpty()
  @IsArray()
  userIds: string[];

  @ApiProperty({
    description: "Whether to block (true) or unblock (false) the users",
    example: true,
  })
  @IsNotEmpty()
  @IsBoolean()
  blockedUser: boolean;
}
