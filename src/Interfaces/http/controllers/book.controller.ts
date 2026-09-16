import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Request,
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
  BookDetailResponseDto,
  BookPaginationResponseDto,
  BookResponseDto,
  BookUrlResponseDto,
  CreateBookDto,
  IsBoughtResponseDto,
  UpdateBookDto,
} from 'src/Aplications/dto/book.dto';
import { BookUseCase } from 'src/Aplications/use_case/book.usecase';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { BookQueryParams } from 'src/Commons/dtos/query-params.dto';
import type { RequestWithUser } from 'src/Commons/interface/auth';
import { BookResult, BooksResult } from 'src/Commons/interface/book';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { Book } from 'src/Domains/entities/book.entitiy';
import { JwtAuthGuard } from 'src/Interfaces/guards/jwt-auth.guard';
import { RolesGuard } from 'src/Interfaces/guards/roles.guard';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import { IdParamsSchema } from 'src/Interfaces/validations';
import {
  booksQuerySchema,
  createBookSchema,
  updateBookSchema,
} from 'src/Interfaces/validations/book.validation';

@ApiTags('Book')
@Controller('books')
export class BookController {
  constructor(private readonly bookUseCase: BookUseCase) {}

  @Post()
  @ApiOperation({ summary: 'Menambah buku' })
  @ApiBearerAuth('JWT-auth')
  @ApiCreatedResponse({
    type: BookResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['admin'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UsePipes(new ZodValidationPipe(createBookSchema))
  async createBook(@Body() bookDto: CreateBookDto) {
    const data = await this.bookUseCase.createBook(bookDto);
    const responseOk: HttpOkDto<Book> = {
      message: 'Buku berhasil ditambah',
      data,
    };

    return responseOk;
  }

  @Get()
  @ApiOperation({ summary: 'Melihat daftar buku' })
  @ApiOkResponse({ type: BookPaginationResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  async getAllBooks(
    @Query(new ZodValidationPipe(booksQuerySchema))
    query: BookQueryParams,
  ) {
    const data = await this.bookUseCase.getAllBooks(query);
    const responseOk: HttpOkDto<PaginationResult<BooksResult>> = {
      message: 'Daftar buku berhasil didapatkan',
      data,
    };

    return responseOk;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Melihat detail buku' })
  @ApiParam({ name: 'id', example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9' })
  @ApiOkResponse({ type: BookDetailResponseDto })
  @ApiNotFoundResponse({ description: 'Data tidak ditemukan' })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  async getBookDetail(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
  ) {
    const data = await this.bookUseCase.getBookDetail(id);
    const responseOk: HttpOkDto<BookResult> = {
      message: 'Berhasil mendapatkan detail buku',
      data,
    };

    return responseOk;
  }

  @Get(':id/file-url')
  @ApiOperation({ summary: 'Mendapatkan url file buku' })
  @ApiBearerAuth('JWT-auth')
  @ApiParam({ name: 'id', example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9' })
  @ApiOkResponse({ type: BookUrlResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['user'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getFileUrl(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
    @Request() request: RequestWithUser,
  ) {
    const userId = request.user?.id as string;
    const data = await this.bookUseCase.getBookUrl(userId, id);
    const responseOk: HttpOkDto<string> = {
      message: 'Berhasil mendapatkan link url file buku',
      data,
    };

    return responseOk;
  }

  @Put(':id')
  @ApiOperation({ summary: 'Mengubah buku' })
  @ApiBearerAuth('JWT-auth')
  @ApiParam({ name: 'id', example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9' })
  @ApiOkResponse({ type: BookResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiNotFoundResponse({ description: 'Data tidak ditemukan' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['admin'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async updateBook(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
    @Body(new ZodValidationPipe(updateBookSchema)) bookDto: UpdateBookDto,
  ) {
    const data = await this.bookUseCase.updateBook(id, bookDto);
    const responseOk: HttpOkDto<Book | null> = {
      message: 'Buku berhasil diupdate',
      data,
    };

    return responseOk;
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Menghapus buku' })
  @ApiBearerAuth('JWT-auth')
  @ApiParam({ name: 'id', example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9' })
  @ApiOkResponse({ type: BookResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiNotFoundResponse({ description: 'Data tidak ditemukan' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['admin'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async deleteBook(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
  ) {
    const data = await this.bookUseCase.deleteBook(id);
    const responseOk: HttpOkDto<Book | null> = {
      message: 'Buku berhasil dihapus',
      data,
    };

    return responseOk;
  }

  @Get(':id/is-bought')
  @ApiOperation({ summary: 'Mengecek apakah buku sudah dibeli oleh user' })
  @ApiBearerAuth('JWT-auth')
  @ApiParam({
    name: 'id',
    example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
  })
  @ApiOkResponse({ type: IsBoughtResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['user'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async isBought(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
    @Request() request: RequestWithUser,
  ) {
    const userId = request.user?.id as string;
    const data = await this.bookUseCase.isBought(userId, id);
    const responseOk: HttpOkDto<boolean> = {
      message: 'Data berhasil didapatkan',
      data,
    };

    return responseOk;
  }

  @Get(':id/edit')
  @ApiOperation({ summary: 'Mendapatkan buku untuk kebutuhan edit' })
  @ApiParam({ name: 'id', example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9' })
  @ApiBearerAuth('JWT-auth')
  @ApiOkResponse({
    type: BookResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['admin'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getForEdit(
    @Param('id', new ZodValidationPipe(IdParamsSchema)) id: string,
  ) {
    const data = await this.bookUseCase.getBookById(id);
    const responseOk: HttpOkDto<Book | null> = {
      message: 'Berhasil mendapatkan buku',
      data,
    };

    return responseOk;
  }
}
