import { Test, TestingModule } from '@nestjs/testing';
import { CompanyService } from '../company.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  repositoryMockFactory,
  MockRepository,
} from '../../../common/mock/test.util';
import { Company } from '../entity/company.entity';
import { Repository } from 'typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CreateCompanyDto } from '../dto/create-company.dto';
import { UpdateCompanyDto } from '../dto/update-company.dto';

describe('CompanyService', () => {
  let service: CompanyService;
  let repositoryMock: MockRepository<Repository<Company>>;

  const company: Company = {
    id: 'company-uuid',
    name: 'Empresa Teste Ltda',
    cnpj: '12.345.678/0001-90',
    timezone: 'America/Sao_Paulo',
    active: true,
  } as Company;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompanyService,
        {
          provide: getRepositoryToken(Company),
          useValue: repositoryMockFactory<Company>(),
        },
      ],
    }).compile();

    service = module.get<CompanyService>(CompanyService);
    repositoryMock = module.get(getRepositoryToken(Company));
  });

  beforeEach(() => jest.clearAllMocks());

  describe('createCompany', () => {
    const dto: CreateCompanyDto = {
      name: 'Empresa Teste Ltda',
      cnpj: '12.345.678/0001-90',
      timezone: 'America/Sao_Paulo',
    };

    it('should create a company successfully', async () => {
      repositoryMock.findOne = jest.fn().mockResolvedValue(null);
      repositoryMock.create = jest.fn().mockReturnValue(company);
      repositoryMock.save = jest.fn().mockResolvedValue(company);

      const result = await service.createCompany(dto);

      expect(result).toEqual(company);
    });

    it('should throw ConflictException when CNPJ already exists', async () => {
      repositoryMock.findOne = jest.fn().mockResolvedValue(company);

      await expect(service.createCompany(dto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should use default timezone when not provided', async () => {
      const dtoWithoutTimezone: CreateCompanyDto = {
        name: 'Empresa Teste Ltda',
        cnpj: '12.345.678/0001-90',
        timezone: undefined,
      };
      repositoryMock.findOne = jest.fn().mockResolvedValue(null);
      repositoryMock.create = jest.fn().mockReturnValue(company);
      repositoryMock.save = jest.fn().mockResolvedValue(company);

      await service.createCompany(dtoWithoutTimezone);

      expect(repositoryMock.create).toHaveBeenCalledWith(
        expect.objectContaining({ timezone: 'America/Sao_Paulo' }),
      );
    });
  });

  describe('getCompanyById', () => {
    it('should return company when found', async () => {
      repositoryMock.findOne = jest.fn().mockResolvedValue(company);

      const result = await service.getCompanyById('company-uuid');

      expect(result).toEqual(company);
    });

    it('should throw NotFoundException when company not found', async () => {
      repositoryMock.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.getCompanyById('non-existent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateCompany', () => {
    it('should update company successfully', async () => {
      const dto: UpdateCompanyDto = { name: 'Empresa Atualizada' };
      repositoryMock.findOne = jest.fn().mockResolvedValue(company);
      repositoryMock.preload = jest.fn().mockResolvedValue({
        ...company,
        ...dto,
        save: () => ({ ...company, ...dto }),
      });

      const result = await service.updateCompany('company-uuid', dto);

      expect(result.name).toBe('Empresa Atualizada');
    });
  });

  describe('getAllCompanies', () => {
    it('should return paginated companies', async () => {
      repositoryMock.findAndCount = jest.fn().mockResolvedValue([[company], 1]);

      const result = await service.getAllCompanies(10, 0);

      expect(result.total).toBe(1);
      expect(result.companies).toHaveLength(1);
      expect(result.skip).toBeNull();
    });

    it('should return empty list when no companies found', async () => {
      repositoryMock.findAndCount = jest.fn().mockResolvedValue([[], 0]);

      const result = await service.getAllCompanies(10, 0);

      expect(result).toStrictEqual({ skip: null, total: 0, companies: [] });
    });

    it('should return nextSkip when more records remain', async () => {
      repositoryMock.findAndCount = jest
        .fn()
        .mockResolvedValue([[company], 20]);

      const result = await service.getAllCompanies(5, 0);

      expect(result.skip).toBe(5);
      expect(result.total).toBe(20);
    });
  });

  describe('deleteCompany', () => {
    it('should soft delete company and return success message', async () => {
      repositoryMock.findOne = jest.fn().mockResolvedValue({ ...company });
      repositoryMock.save = jest
        .fn()
        .mockResolvedValue({ ...company, active: false });

      const result = await service.deleteCompany('company-uuid');

      expect(result).toBe('company deleted successfully');
      expect(repositoryMock.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException when company not found', async () => {
      repositoryMock.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.deleteCompany('non-existent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
