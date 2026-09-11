import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { HttpOkDto } from 'src/Aplications/dto';
import {
  CategoriesResponseDto,
  CategoryResponseDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from 'src/Aplications/dto/category.dto';
import { CategoryUseCase } from 'src/Aplications/use_case/category.usecase';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { Category } from 'src/Domains/entities/category.entity';
import { JwtAuthGuard } from 'src/Interfaces/guards/jwt-auth.guard';
import { RolesGuard } from 'src/Interfaces/guards/roles.guard';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import { IdParamsSchema } from 'src/Interfaces/validations';
import {
  createCategorySchema,
  updateCategorySchema,
} from 'src/Interfaces/validations/category.validation';

@ApiTags('Category')
@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryUseCase: CategoryUseCase) {}

  @Post()
  @ApiOperation({ summary: 'Menambah Kategori' })
  @ApiBearerAuth('JWT-auth')
  @ApiCreatedResponse({
    type: CategoryResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['admin'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UsePipes(new ZodValidationPipe(createCategorySchema))
  async createCategory(@Body() categoryDto: CreateCategoryDto) {
    const data = await this.categoryUseCase.createCategory(categoryDto);
    const responseOk: HttpOkDto<Category> = {
      message: 'Kategori berhasil ditambahkan',
      data,
    };

    return responseOk;
  }

  @Get()
  @ApiOperation({ summary: 'Melihat daftar kategori' })
  @ApiOkResponse({ type: CategoriesResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  async getAllCategories() {
    const data = await this.categoryUseCase.getAllCategories();
    const responseOk: HttpOkDto<Category[]> = {
      message: 'Daftar kategori berhasil didapatkan',
      data,
    };

    return responseOk;
  }

  @Put(':id')
  @ApiOperation({ summary: 'Mengubah kategori' })
  @ApiBearerAuth('JWT-auth')
  @ApiParam({ name: 'id', example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9' })
  @ApiOkResponse({ type: CategoryResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiNotFoundResponse({ description: 'Data tidak ditemukan' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['admin'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async updateCategory(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
    @Body(new ZodValidationPipe(updateCategorySchema))
    categoryDto: UpdateCategoryDto,
  ) {
    const data = await this.categoryUseCase.updateCategory(id, categoryDto);
    const responseOk: HttpOkDto<Category | null> = {
      message: 'Kategori berhasil diubah',
      data,
    };

    return responseOk;
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Menghapus kategori' })
  @ApiBearerAuth('JWT-auth')
  @ApiParam({ name: 'id', example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9' })
  @ApiOkResponse({ type: CategoryResponseDto })
  @ApiNotFoundResponse({ description: 'Data tidak ditemukan' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @ApiParam({ name: 'id', example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9' })
  @Roles(['admin'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async deleteCategory(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
  ) {
    const data = await this.categoryUseCase.deleteCategory(id);
    const responseOk: HttpOkDto<Category | null> = {
      message: 'Kategori berhasil dihapus',
      data,
    };

    return responseOk;
  }
}
