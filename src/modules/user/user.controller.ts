import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { UserService } from './user.service';
import { UserDto } from './dto/user.response.dto';
import { CreateUserDto } from './dto/create-user.request.dto';
import { DeleteResponseDto } from './dto/delete-user.response.dto';
import { UpdateUserDto } from './dto/update-user.request.dto';
import { GetAllUsersResponseDto } from './dto/get-all-users.response.dto';
import { UpdateUserTypeDto } from './dto/update-user-type.request.dto';
import { UpdateBlockedUserDto } from './dto/update-blocked-user.request.dto';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserTypeEnum } from './entity/user.entity';

@ApiBearerAuth()
@ApiTags('User')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseGuards(AuthGuard(), RolesGuard)
  @Roles(UserTypeEnum.COMPANY_ADMIN)
  @Post()
  @ApiOperation({ summary: 'Cria um novo usuário' })
  @ApiCreatedResponse({ type: UserDto })
  @ApiConflictResponse({ description: 'Usuário já cadastrado' })
  async createUser(@Body() createUserDto: CreateUserDto) {
    return await this.userService.createUser(createUserDto);
  }

  @UseGuards(AuthGuard(), RolesGuard)
  @Roles(UserTypeEnum.COMPANY_ADMIN)
  @Put('userType')
  @ApiOperation({ summary: 'Atualiza o tipo de usuário' })
  @ApiOkResponse({ type: UserDto })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado' })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  async updateUsersType(@Body() updateUserTypeDto: UpdateUserTypeDto) {
    return await this.userService.updateUsersType(updateUserTypeDto);
  }

  @UseGuards(AuthGuard(), RolesGuard)
  @Roles(UserTypeEnum.TEAM_ADMIN)
  @Put('blockedUser')
  @ApiOperation({ summary: 'Bloqueia e desbloqueia um usuário' })
  @ApiOkResponse({ type: UserDto })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado' })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  async updateBlockedUsers(@Body() updateBlockedUserDto: UpdateBlockedUserDto) {
    return await this.userService.updateBlockedUsers(updateBlockedUserDto);
  }

  @UseGuards(AuthGuard())
  @Put(':userId')
  @ApiOperation({ summary: 'Atualiza um usuário' })
  @ApiOkResponse({ type: UserDto })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado' })
  @ApiBadRequestResponse({ description: 'Dados inválidos' })
  async updateUser(
    @Param('userId') userId: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return await this.userService.updateUser(userId, updateUserDto);
  }

  @UseGuards(AuthGuard())
  @Get()
  @ApiOperation({ summary: 'Retorna todos os usuários' })
  @ApiQuery({ name: 'take', required: false })
  @ApiQuery({ name: 'skip', required: false })
  @ApiQuery({ name: 'userId', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'email', required: false })
  @ApiQuery({ name: 'phone', required: false })
  @ApiQuery({ name: 'companyId', required: false })
  @ApiOkResponse({ type: GetAllUsersResponseDto })
  async getAllUsers(
    @Query('take') take = 10,
    @Query('skip') skip = 0,
    @Query('userId') userId?: string,
    @Query('search') search?: string,
    @Query('email') email?: string,
    @Query('phone') phone?: string,
    @Query('companyId') companyId?: string,
  ) {
    return await this.userService.getAllUsers(
      take,
      skip,
      userId,
      search,
      email,
      phone,
      companyId,
    );
  }

  @UseGuards(AuthGuard())
  @Get(':userId')
  @ApiOperation({ summary: 'Retorna um usuário pelo ID' })
  @ApiOkResponse({ type: UserDto })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado' })
  async getUserById(@Param('userId') userId: string) {
    return await this.userService.getUserById(userId);
  }

  @UseGuards(AuthGuard(), RolesGuard)
  @Roles(UserTypeEnum.COMPANY_ADMIN)
  @Delete(':userId')
  @ApiOperation({ summary: 'Remove um usuário (soft delete)' })
  @ApiOkResponse({ type: DeleteResponseDto })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado' })
  async deleteUserById(@Param('userId') userId: string) {
    return { message: await this.userService.deleteUser(userId) };
  }
}
