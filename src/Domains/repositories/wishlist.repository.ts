import { PaginationResult } from 'src/Commons/results/pagination.result';
import { Wishlist } from '../entities/wishlist.entity';
import { BooksResult } from 'src/Commons/interface/book';
import { PaginationQueryParams } from 'src/Commons/dtos/query-params.dto';

export abstract class AbstractWishlistRepository {
  abstract create(wishlist: Wishlist): Promise<Wishlist>;
  abstract get(
    userId: string,
    query: PaginationQueryParams,
  ): Promise<PaginationResult<BooksResult>>;
  abstract getByBookId(
    userId: string,
    bookId: string,
  ): Promise<Wishlist | null>;
  abstract delete(userId: string, bookId: string): Promise<Wishlist | null>;
  abstract isWishlist(userId: string, bookId: string): Promise<boolean>;
}
