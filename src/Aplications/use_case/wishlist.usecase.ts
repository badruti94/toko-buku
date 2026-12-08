import { Injectable, ConflictException } from '@nestjs/common';
import { CreateWishlistDto } from '../dto/wishlist.dto';
import { Wishlist } from 'src/Domains/entities/wishlist.entity';
import { AbstractWishlistRepository } from 'src/Domains/repositories/wishlist.repository';
import { PaginationQueryParams } from 'src/Commons/dtos/query-params.dto';

@Injectable()
export class WishlistUseCase {
  constructor(
    private readonly wishlistRepository: AbstractWishlistRepository,
  ) {}

  async createWishlist(userId: string, wishlistDto: CreateWishlistDto) {
    const exists = await this.wishlistRepository.isWishlist(
      userId,
      wishlistDto.book_id,
    );
    if (exists) throw new ConflictException('Buku sudah ada di wishlist');

    const wishlist = new Wishlist();
    Object.assign(wishlist, wishlistDto);
    wishlist.user_id = userId;

    return await this.wishlistRepository.create(wishlist);
  }

  async getAllWishlist(userId: string, query: PaginationQueryParams) {
    return await this.wishlistRepository.get(userId, query);
  }

  async delete(userId: string, bookId: string) {
    return await this.wishlistRepository.delete(userId, bookId);
  }

  async isWishlist(userId: string, bookId: string) {
    return await this.wishlistRepository.isWishlist(userId, bookId);
  }
}
