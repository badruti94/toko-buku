import { InjectRepository } from '@nestjs/typeorm';
import { AbstractWishlistRepository } from 'src/Domains/repositories/wishlist.repository';
import { WishlistTypeOrmEntity } from '../entities/wishlist.entity';
import { Repository } from 'typeorm';
import { Wishlist } from 'src/Domains/entities/wishlist.entity';
import { NotFoundException } from '@nestjs/common';
import { BooksResult } from 'src/Commons/interface/book';

export class WishlistRepository extends AbstractWishlistRepository {
  constructor(
    @InjectRepository(WishlistTypeOrmEntity)
    private readonly wishlistModel: Repository<WishlistTypeOrmEntity>,
  ) {
    super();
  }

  async create(wishlist: Wishlist): Promise<Wishlist> {
    return await this.wishlistModel.save(wishlist);
  }

  async get(userId: string): Promise<BooksResult[]> {
    const sql = `
    SELECT
    b.id, b.title, b.price, b.cover_url,
    c.name as category, a.name as author
    FROM wishlists w
    JOIN books b ON w.book_id = b.id
    JOIN categories c ON b.category_id = c.id
    JOIN authors a ON b.author_id = a.id
    WHERE w.user_id = $1;
    `;

    const wishlists = await this.wishlistModel.query<BooksResult[]>(sql, [
      userId,
    ]);
    return wishlists;
  }

  async getByBookId(bookId: string): Promise<Wishlist | null> {
    const wishlist = await this.wishlistModel.findOneBy({ book_id: bookId });
    if (!wishlist) throw new NotFoundException('wishlist tidak ditemukan');
    return wishlist;
  }

  async delete(bookId: string): Promise<Wishlist | null> {
    const wishlist = await this.getByBookId(bookId);
    const deleted = await this.wishlistModel.delete({ book_id: bookId });
    if (!deleted.affected)
      throw new NotFoundException('wishlist tidak ditemukan');

    return wishlist;
  }
}
