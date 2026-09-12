import { Wishlist } from '../entities/wishlist.entity';
import { BooksResult } from 'src/Commons/interface/book';

export abstract class AbstractWishlistRepository {
  abstract create(wishlist: Wishlist): Promise<Wishlist>;
  abstract get(userId: string): Promise<BooksResult[]>;
  abstract getByBookId(bookId: string): Promise<Wishlist | null>;
  abstract delete(bookId: string): Promise<Wishlist | null>;
}
