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
  AuthorPaginationResponseDto,
  AuthorResponseDto,
  AuthorsResponseDto,
  CreateAuthorDto,
  UpdateAuthorDto,
} from 'src/Aplications/dto/author.dto';
import { AuthorUseCase } from 'src/Aplications/use_case/author.usecase';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { PaginationQueryParams } from 'src/Commons/dtos/query-params.dto';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { Author } from 'src/Domains/entities/author.entity';
import { JwtAuthGuard } from 'src/Interfaces/guards/jwt-auth.guard';
import { RolesGuard } from 'src/Interfaces/guards/roles.guard';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import { IdParamsSchema, paginationSchema } from 'src/Interfaces/validations';
import {
  createAuthorSchema,
  updateAuthorSchema,
} from 'src/Interfaces/validations/author.validation';

@ApiTags('Author')
@Controller('authors')
export class AuthorController {
  constructor(private readonly authorUseCase: AuthorUseCase) {}

  @Post()
  @ApiOperation({ summary: 'Menambah Author' })
  @ApiBearerAuth('JWT-auth')
  @ApiCreatedResponse({
    type: AuthorResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['admin'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UsePipes(new ZodValidationPipe(createAuthorSchema))
  async createAuthor(@Body() authorDto: CreateAuthorDto) {
    const data = await this.authorUseCase.createAuthor(authorDto);
    const responseOk: HttpOkDto<Author> = {
      message: 'Author berhasil ditambah',
      data,
    };

    return responseOk;
  }

  @Get()
  @ApiOperation({ summary: 'Melihat daftar author' })
  @ApiOkResponse({ type: AuthorPaginationResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  async getAllAuthors(
    @Query(new ZodValidationPipe(paginationSchema))
    query: PaginationQueryParams,
  ) {
    const data = await this.authorUseCase.getAllAuthors(query);
    const responseOk: HttpOkDto<PaginationResult<Author>> = {
      message: 'Daftar author berhasil didapatkan',
      data,
    };

    return responseOk;
  }

  @Get('get-all')
  @ApiOperation({ summary: 'Melihat daftar author tanpa pagination' })
  @ApiOkResponse({ type: AuthorsResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  async getAllAuthorsNoPagination() {
    const data = await this.authorUseCase.getAllAuthorsNoPagination();
    const responseOk: HttpOkDto<Author[]> = {
      message: 'Daftar author berhasil didapatkan',
      data,
    };

    return responseOk;
  }

  @Put(':id')
  @ApiOperation({ summary: 'Mengubah author' })
  @ApiBearerAuth('JWT-auth')
  @ApiParam({ name: 'id', example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9' })
  @ApiOkResponse({ type: AuthorResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiNotFoundResponse({ description: 'Data tidak ditemukan' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['admin'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async updateAuthor(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
    @Body(new ZodValidationPipe(updateAuthorSchema)) authorDto: UpdateAuthorDto,
  ) {
    const data = await this.authorUseCase.updateAuthor(id, authorDto);
    const responseOk: HttpOkDto<Author | null> = {
      message: 'Author berhasil diupdate',
      data,
    };

    return responseOk;
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Menghapus author' })
  @ApiBearerAuth('JWT-auth')
  @ApiParam({ name: 'id', example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9' })
  @ApiBearerAuth('JWT-auth')
  @ApiParam({ name: 'id', example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9' })
  @ApiOkResponse({ type: AuthorResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiNotFoundResponse({ description: 'Data tidak ditemukan' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['admin'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async deleteAuthor(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
  ) {
    const data = await this.authorUseCase.deleteAuthor(id);
    const responseOk: HttpOkDto<Author | null> = {
      message: 'Author berhasil dihapus',
      data,
    };

    return responseOk;
  }
}
