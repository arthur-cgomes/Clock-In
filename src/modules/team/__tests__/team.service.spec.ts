import { Test, TestingModule } from "@nestjs/testing";
import { TeamService } from "../team.service";
import { getRepositoryToken } from "@nestjs/typeorm";
import {
  repositoryMockFactory,
  MockRepository,
} from "../../../common/mock/test.util";
import { Team } from "../entity/team.entity";
import { Repository } from "typeorm";
import { NotFoundException } from "@nestjs/common";
import { CreateTeamDto } from "../dto/create-team.dto";

describe("TeamService", () => {
  let service: TeamService;
  let repositoryMock: MockRepository<Repository<Team>>;

  const team: Team = {
    id: "team-uuid",
    name: "Equipe Dev",
    companyId: "company-uuid",
    active: true,
    users: [],
  } as unknown as Team;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TeamService,
        {
          provide: getRepositoryToken(Team),
          useValue: repositoryMockFactory<Team>(),
        },
      ],
    }).compile();

    service = module.get<TeamService>(TeamService);
    repositoryMock = module.get(getRepositoryToken(Team));
  });

  beforeEach(() => jest.clearAllMocks());

  describe("createTeam", () => {
    it("should create a team successfully", async () => {
      const dto: CreateTeamDto = {
        name: "Equipe Dev",
        companyId: "company-uuid",
      };
      repositoryMock.create = jest.fn().mockReturnValue(team);
      repositoryMock.save = jest.fn().mockResolvedValue(team);

      const result = await service.createTeam(dto);

      expect(result).toEqual(team);
    });
  });

  describe("getTeamById", () => {
    it("should return team when found", async () => {
      repositoryMock.findOne = jest.fn().mockResolvedValue(team);

      const result = await service.getTeamById("team-uuid");

      expect(result).toEqual(team);
    });

    it("should throw NotFoundException when team not found", async () => {
      repositoryMock.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.getTeamById("non-existent")).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("getAllTeams", () => {
    it("should return paginated teams without companyId filter", async () => {
      repositoryMock.findAndCount = jest.fn().mockResolvedValue([[team], 1]);

      const result = await service.getAllTeams(10, 0);

      expect(result.total).toBe(1);
      expect(result.teams).toHaveLength(1);
      expect(result.skip).toBeNull();
    });

    it("should return paginated teams with companyId filter", async () => {
      repositoryMock.findAndCount = jest.fn().mockResolvedValue([[team], 1]);

      const result = await service.getAllTeams(10, 0, "company-uuid");

      expect(result.total).toBe(1);
      expect(repositoryMock.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ companyId: "company-uuid" }),
        }),
      );
    });

    it("should return empty list when no teams found", async () => {
      repositoryMock.findAndCount = jest.fn().mockResolvedValue([[], 0]);

      const result = await service.getAllTeams(10, 0);

      expect(result).toStrictEqual({ skip: null, total: 0, teams: [] });
    });

    it("should return nextSkip when more records remain", async () => {
      repositoryMock.findAndCount = jest.fn().mockResolvedValue([[team], 20]);

      const result = await service.getAllTeams(5, 0);

      expect(result.skip).toBe(5);
      expect(result.total).toBe(20);
    });
  });

  describe("deleteTeam", () => {
    it("should soft delete team and return success message", async () => {
      repositoryMock.findOne = jest.fn().mockResolvedValue({ ...team });
      repositoryMock.save = jest
        .fn()
        .mockResolvedValue({ ...team, active: false });

      const result = await service.deleteTeam("team-uuid");

      expect(result).toBe("team deleted successfully");
    });

    it("should throw NotFoundException when team not found", async () => {
      repositoryMock.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.deleteTeam("non-existent")).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
