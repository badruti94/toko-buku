import { BookQueryParams } from 'src/Commons/dtos/query-params.dto';
import { Book } from '../entities/book.entitiy';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { BookResult, BooksResult } from 'src/Commons/interface/book';

export abstract class AbstractBookRepository {
  abstract create(book: Book): Promise<Book>;
  abstract get(query: BookQueryParams): Promise<PaginationResult<BooksResult>>;
  abstract getById(id: string): Promise<Book | null>;
  abstract getDetailById(id: string): Promise<BookResult>;
  abstract update(id: string, book: Book): Promise<Book | null>;
  abstract delete(id: string): Promise<Book | null>;
}
