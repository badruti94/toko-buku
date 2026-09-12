import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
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
  WishlistResponseDto,
  WishlistsResponseDto,
} from 'src/Aplications/dto/wishlist.dto';
import { WishlistUseCase } from 'src/Aplications/use_case/wishlist.usecase';
import type { RequestWithUser } from 'src/Commons/interface/auth';
import { BooksResult } from 'src/Commons/interface/book';
import { Wishlist } from 'src/Domains/entities/wishlist.entity';
import { JwtAuthGuard } from 'src/Interfaces/guards/jwt-auth.guard';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import { IdParamsSchema } from 'src/Interfaces/validations';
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
  @UseGuards(JwtAuthGuard)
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
  @UseGuards(JwtAuthGuard)
  async getWishlists(@Request() request: RequestWithUser) {
    const userId = request.user?.id as string;

    const data = await this.wishlistUseCase.getAllWishlist(userId);
    const responseOk: HttpOkDto<BooksResult[]> = {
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
  @UseGuards(JwtAuthGuard)
  async deleteWishlist(
    @Param('book_id', new ZodValidationPipe(IdParamsSchema)) bookId: string,
  ) {
    const data = await this.wishlistUseCase.delete(bookId);
    const responseOk: HttpOkDto<Wishlist | null> = {
      message: 'Wishlist berhasil dihapus',
      data,
    };

    return responseOk;
  }
}
