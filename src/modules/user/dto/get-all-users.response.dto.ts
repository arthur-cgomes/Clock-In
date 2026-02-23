import { ApiProperty } from "@nestjs/swagger";
import { User } from "../entity/user.entity";
import { UserDto } from "./user.response.dto";

export class GetAllUsersResponseDto {
  @ApiProperty({ description: "Total number of users", example: 42 })
  total: number;

  @ApiProperty({
    description: "Next skip value for pagination, null if no more pages",
    example: 10,
    nullable: true,
  })
  skip: number;

  @ApiProperty({ type: UserDto, isArray: true })
  users: User[];
}
