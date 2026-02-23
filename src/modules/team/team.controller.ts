import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { TeamService } from './team.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserTypeEnum } from '../user/entity/user.entity';

@ApiBearerAuth()
@ApiTags('Team')
@UseGuards(AuthGuard(), RolesGuard)
@Controller('teams')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Roles(UserTypeEnum.COMPANY_ADMIN)
  @Post()
  @ApiOperation({ summary: 'Cria um novo time' })
  @ApiCreatedResponse({ description: 'Time criado com sucesso' })
  async createTeam(@Body() dto: CreateTeamDto) {
    return await this.teamService.createTeam(dto);
  }

  @Roles(UserTypeEnum.TEAM_ADMIN)
  @Get()
  @ApiOperation({ summary: 'Lista todos os times' })
  @ApiQuery({ name: 'take', required: false })
  @ApiQuery({ name: 'skip', required: false })
  @ApiQuery({ name: 'companyId', required: false })
  @ApiOkResponse({ description: 'Lista de times' })
  async getAllTeams(
    @Query('take') take = 10,
    @Query('skip') skip = 0,
    @Query('companyId') companyId?: string,
  ) {
    return await this.teamService.getAllTeams(take, skip, companyId);
  }

  @Roles(UserTypeEnum.TEAM_ADMIN)
  @Get(':teamId')
  @ApiOperation({ summary: 'Retorna um time pelo ID' })
  @ApiOkResponse({ description: 'Time encontrado' })
  @ApiNotFoundResponse({ description: 'Time não encontrado' })
  async getTeamById(@Param('teamId') teamId: string) {
    return await this.teamService.getTeamById(teamId);
  }

  @Roles(UserTypeEnum.COMPANY_ADMIN)
  @Delete(':teamId')
  @ApiOperation({ summary: 'Remove um time (soft delete)' })
  @ApiOkResponse({ description: 'Time removido com sucesso' })
  @ApiNotFoundResponse({ description: 'Time não encontrado' })
  async deleteTeam(@Param('teamId') teamId: string) {
    return { message: await this.teamService.deleteTeam(teamId) };
  }
}
