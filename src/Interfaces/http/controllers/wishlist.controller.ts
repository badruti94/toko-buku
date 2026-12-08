import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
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
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { HttpOkDto } from 'src/Aplications/dto';
import {
  CreateWishlistDto,
  IsWishtlistResponseDto,
  WishlistResponseDto,
  WishlistsResponseDto,
} from 'src/Aplications/dto/wishlist.dto';
import { WishlistUseCase } from 'src/Aplications/use_case/wishlist.usecase';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { PaginationQueryParams } from 'src/Commons/dtos/query-params.dto';
import type { RequestWithUser } from 'src/Commons/interface/auth';
import { BooksResult } from 'src/Commons/interface/book';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { Wishlist } from 'src/Domains/entities/wishlist.entity';
import { JwtAuthGuard } from 'src/Interfaces/guards/jwt-auth.guard';
import { RolesGuard } from 'src/Interfaces/guards/roles.guard';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import { IdParamsSchema, paginationSchema } from 'src/Interfaces/validations';
import { createWishlistSchema } from 'src/Interfaces/validations/wishlist.validation';

@ApiTags('Wishlist')
@Controller('wishlists')
export class WishlistController {
  constructor(private readonly wishlistUseCase: WishlistUseCase) {}

  @Post()
  @ApiOperation({ summary: 'Menambah wishlist' })
  @ApiBearerAuth('JWT-auth')
  @ApiCreatedResponse({
    type: WishlistResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['user'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UsePipes(new ZodValidationPipe(createWishlistSchema))
  async createWishlist(
    @Body() wishlistDto: CreateWishlistDto,
    @Request() request: RequestWithUser,
  ) {
    const userId = request.user?.id as string;

    const data = await this.wishlistUseCase.createWishlist(userId, wishlistDto);
    const responseOk: HttpOkDto<Wishlist> = {
      message: 'Wishlist berhasil ditambahkan',
      data,
    };

    return responseOk;
  }

  @Get()
  @ApiOperation({ summary: 'Mendapatkan daftar wishlist' })
  @ApiBearerAuth('JWT-auth')
  @ApiOkResponse({ type: WishlistsResponseDto })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['user'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getWishlists(
    @Query(new ZodValidationPipe(paginationSchema))
    query: PaginationQueryParams,
    @Request() request: RequestWithUser,
  ) {
    const userId = request.user?.id as string;

    const data = await this.wishlistUseCase.getAllWishlist(userId, query);
    const responseOk: HttpOkDto<PaginationResult<BooksResult>> = {
      message: 'Daftar wishlist berhasil didapatkan',
      data,
    };

    return responseOk;
  }

  @Delete(':book_id')
  @ApiOperation({ summary: 'Menghapus wishlist' })
  @ApiBearerAuth('JWT-auth')
  @ApiOkResponse({ type: WishlistsResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @ApiParam({
    name: 'book_id',
    example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
  })
  @Roles(['user'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async deleteWishlist(
    @Param('book_id', new ZodValidationPipe(IdParamsSchema)) bookId: string,
    @Request() request: RequestWithUser,
  ) {
    const userId = request.user?.id as string;
    const data = await this.wishlistUseCase.delete(userId, bookId);
    const responseOk: HttpOkDto<Wishlist | null> = {
      message: 'Wishlist berhasil dihapus',
      data,
    };

    return responseOk;
  }

  @Get('is-wishlist/:book_id')
  @ApiOperation({ summary: 'Mengecek apakah sudah ditambahkan ke wishlist' })
  @ApiBearerAuth('JWT-auth')
  @ApiParam({
    name: 'book_id',
    example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
  })
  @ApiOkResponse({ type: IsWishtlistResponseDto })
  @ApiBadRequestResponse({ description: 'Validasi gagal' })
  @ApiInternalServerErrorResponse({ description: 'Ada kesalahan di server' })
  @Roles(['user'])
  @UseGuards(JwtAuthGuard, RolesGuard)
  async isWishlist(
    @Param('book_id', new ZodValidationPipe(IdParamsSchema)) bookId: string,
    @Request() request: RequestWithUser,
  ) {
    const userId = request.user?.id as string;

    const data = await this.wishlistUseCase.isWishlist(userId, bookId);
    const responseOk: HttpOkDto<boolean> = {
      message: 'Data berhasil didapatkan',
      data,
    };

    return responseOk;
  }
}
