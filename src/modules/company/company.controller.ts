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
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { AuthGuard } from "@nestjs/passport";
import { CompanyService } from "./company.service";
import { CreateCompanyDto } from "./dto/create-company.dto";
import { UpdateCompanyDto } from "./dto/update-company.dto";
import { RolesGuard } from "../../common/guards/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { UserTypeEnum } from "../user/entity/user.entity";

@ApiBearerAuth()
@ApiTags("Company")
@UseGuards(AuthGuard(), RolesGuard)
@Controller("companies")
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @Roles(UserTypeEnum.SUPER_ADMIN)
  @Post()
  @ApiOperation({ summary: "Cria uma nova empresa" })
  @ApiCreatedResponse({ description: "Empresa criada com sucesso" })
  async createCompany(@Body() dto: CreateCompanyDto) {
    return await this.companyService.createCompany(dto);
  }

  @Roles(UserTypeEnum.COMPANY_ADMIN)
  @Put(":companyId")
  @ApiOperation({ summary: "Atualiza uma empresa" })
  @ApiOkResponse({ description: "Empresa atualizada com sucesso" })
  @ApiNotFoundResponse({ description: "Empresa não encontrada" })
  async updateCompany(
    @Param("companyId") companyId: string,
    @Body() dto: UpdateCompanyDto,
  ) {
    return await this.companyService.updateCompany(companyId, dto);
  }

  @Roles(UserTypeEnum.SUPER_ADMIN)
  @Get()
  @ApiOperation({ summary: "Lista todas as empresas" })
  @ApiQuery({ name: "take", required: false })
  @ApiQuery({ name: "skip", required: false })
  @ApiOkResponse({ description: "Lista de empresas" })
  async getAllCompanies(@Query("take") take = 10, @Query("skip") skip = 0) {
    return await this.companyService.getAllCompanies(take, skip);
  }

  @Roles(UserTypeEnum.COMPANY_ADMIN)
  @Get(":companyId")
  @ApiOperation({ summary: "Retorna uma empresa pelo ID" })
  @ApiOkResponse({ description: "Empresa encontrada" })
  @ApiNotFoundResponse({ description: "Empresa não encontrada" })
  async getCompanyById(@Param("companyId") companyId: string) {
    return await this.companyService.getCompanyById(companyId);
  }

  @Roles(UserTypeEnum.SUPER_ADMIN)
  @Delete(":companyId")
  @ApiOperation({ summary: "Remove uma empresa (soft delete)" })
  @ApiOkResponse({ description: "Empresa removida com sucesso" })
  @ApiNotFoundResponse({ description: "Empresa não encontrada" })
  async deleteCompany(@Param("companyId") companyId: string) {
    return { message: await this.companyService.deleteCompany(companyId) };
  }
}
