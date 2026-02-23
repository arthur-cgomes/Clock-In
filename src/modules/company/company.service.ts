import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Company } from "./entity/company.entity";
import { CreateCompanyDto } from "./dto/create-company.dto";
import { UpdateCompanyDto } from "./dto/update-company.dto";

@Injectable()
export class CompanyService {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {}

  public async createCompany(dto: CreateCompanyDto): Promise<Company> {
    const existing = await this.companyRepository.findOne({
      where: { cnpj: dto.cnpj, active: true },
    });

    if (existing) {
      throw new ConflictException("company with this cnpj already registered");
    }

    const company = this.companyRepository.create({
      ...dto,
      timezone: dto.timezone || "America/Sao_Paulo",
    });

    return await this.companyRepository.save(company);
  }

  public async updateCompany(
    companyId: string,
    dto: UpdateCompanyDto,
  ): Promise<Company> {
    await this.getCompanyById(companyId);

    return await (
      await this.companyRepository.preload({ id: companyId, ...dto })
    ).save();
  }

  public async getCompanyById(companyId: string): Promise<Company> {
    const company = await this.companyRepository.findOne({
      where: { id: companyId, active: true },
    });

    if (!company) {
      throw new NotFoundException("company not found");
    }

    return company;
  }

  public async getAllCompanies(
    take: number,
    skip: number,
  ): Promise<{ total: number; skip: number; companies: Company[] }> {
    const [companies, count] = await this.companyRepository.findAndCount({
      where: { active: true },
      take,
      skip,
    });

    if (companies.length === 0) {
      return { skip: null, total: 0, companies };
    }

    const over = count - Number(take) - Number(skip);
    const nextSkip = over <= 0 ? null : Number(skip) + Number(take);

    return { skip: nextSkip, total: count, companies };
  }

  public async deleteCompany(companyId: string): Promise<string> {
    const company = await this.getCompanyById(companyId);

    company.deleteAt = new Date().toISOString();
    company.active = false;
    await this.companyRepository.save(company);

    return "company deleted successfully";
  }
}
