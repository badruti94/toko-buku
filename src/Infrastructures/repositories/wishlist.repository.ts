import { InjectRepository } from '@nestjs/typeorm';
import { AbstractWishlistRepository } from 'src/Domains/repositories/wishlist.repository';
import { WishlistTypeOrmEntity } from '../entities/wishlist.entity';
import { DataSource, Repository } from 'typeorm';
import { Wishlist } from 'src/Domains/entities/wishlist.entity';
import { NotFoundException } from '@nestjs/common';
import { BooksResult } from 'src/Commons/interface/book';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { PaginationQueryParams } from 'src/Commons/dtos/query-params.dto';
import { buildListQuery } from 'src/Commons/helpers/query.helper';

export class WishlistRepository extends AbstractWishlistRepository {
  constructor(
    @InjectRepository(WishlistTypeOrmEntity)
    private readonly wishlistModel: Repository<WishlistTypeOrmEntity>,
    private readonly dataSource: DataSource,
  ) {
    super();
  }

  async create(wishlist: Wishlist): Promise<Wishlist> {
    return await this.wishlistModel.save(wishlist);
  }

  async get(
    userId: string,
    query: PaginationQueryParams,
  ): Promise<PaginationResult<BooksResult>> {
    const sql = `
        SELECT
        b.id, b.title, b.price, b.cover_url,
        c.name as category, a.name as author
        FROM wishlists w
        JOIN books b ON w.book_id = b.id
        JOIN categories c ON b.category_id = c.id
        JOIN authors a ON b.author_id = a.id
    `;
    const countSql = `
        SELECT
        COUNT(*)::int AS count
        FROM wishlists w
        JOIN books b ON w.book_id = b.id
        JOIN categories c ON b.category_id = c.id
        JOIN authors a ON b.author_id = a.id
    `;

    const { itemsSql, finalCountSql, page, limit, replacements } =
      buildListQuery({
        baseSql: sql,
        countSql,
        page: query.page,
        limit: query.limit,
        sort: 'created_at:desc',
        sortMap: {
          created_at: 'w.created_at',
        },
        filters: {
          user_id: userId,
        },
        filterHandlers: {
          user_id: (value: string) => ({
            sql: 'w.user_id = :user_id',
            replacements: { user_id: value },
          }),
        },
      });

    const [escapedQuery, parameters] =
      this.dataSource.driver.escapeQueryWithParameters(itemsSql, replacements);
    const books = await this.wishlistModel.query<BooksResult[]>(
      escapedQuery,
      parameters,
    );

    const [escapedQueryCount, parametersCount] =
      this.dataSource.driver.escapeQueryWithParameters(
        finalCountSql,
        replacements,
      );
    const countRow = await this.wishlistModel.query<{ count: number }[]>(
      escapedQueryCount,
      parametersCount,
    );

    const totalItems = Number(countRow[0]?.count ?? 0);
    const totalPages = limit > 0 ? Math.ceil(totalItems / limit) : 0;

    const pagination: PaginationResult<BooksResult> = {
      items: books,
      meta: {
        page,
        limit,
        totalItems,
        totalPages,
      },
    };

    return pagination;
  }

  async getByBookId(userId: string, bookId: string): Promise<Wishlist | null> {
    const wishlist = await this.wishlistModel.findOneBy({
      user_id: userId,
      book_id: bookId,
    });
    if (!wishlist) throw new NotFoundException('wishlist tidak ditemukan');
    return wishlist;
  }

  async delete(userId: string, bookId: string): Promise<Wishlist | null> {
    const wishlist = await this.getByBookId(userId, bookId);
    const deleted = await this.wishlistModel.delete({
      user_id: userId,
      book_id: bookId,
    });
    if (!deleted.affected)
      throw new NotFoundException('wishlist tidak ditemukan');

    return wishlist;
  }

  async isWishlist(userId: string, bookId: string): Promise<boolean> {
    return await this.wishlistModel.existsBy({
      user_id: userId,
      book_id: bookId,
    });
  }
}
