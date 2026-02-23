import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Team } from './entity/team.entity';
import { CreateTeamDto } from './dto/create-team.dto';

@Injectable()
export class TeamService {
  constructor(
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
  ) {}

  public async createTeam(dto: CreateTeamDto): Promise<Team> {
    const team = this.teamRepository.create({
      name: dto.name,
      companyId: dto.companyId,
    });

    return await this.teamRepository.save(team);
  }

  public async getTeamById(teamId: string): Promise<Team> {
    const team = await this.teamRepository.findOne({
      where: { id: teamId, active: true },
      relations: ['users'],
    });

    if (!team) {
      throw new NotFoundException('team not found');
    }

    return team;
  }

  public async getAllTeams(
    take: number,
    skip: number,
    companyId?: string,
  ): Promise<{ total: number; skip: number; teams: Team[] }> {
    const where: any = { active: true };
    if (companyId) where.companyId = companyId;

    const [teams, count] = await this.teamRepository.findAndCount({
      where,
      take,
      skip,
    });

    if (teams.length === 0) {
      return { skip: null, total: 0, teams };
    }

    const over = count - Number(take) - Number(skip);
    const nextSkip = over <= 0 ? null : Number(skip) + Number(take);

    return { skip: nextSkip, total: count, teams };
  }

  public async deleteTeam(teamId: string): Promise<string> {
    const team = await this.getTeamById(teamId);

    team.deleteAt = new Date().toISOString();
    team.active = false;
    await this.teamRepository.save(team);

    return 'team deleted successfully';
  }
}
