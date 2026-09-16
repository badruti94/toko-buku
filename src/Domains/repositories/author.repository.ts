import { PaginationResult } from 'src/Commons/results/pagination.result';
import { Author } from '../entities/author.entity';
import { PaginationQueryParams } from 'src/Commons/dtos/query-params.dto';

export abstract class AbstractAuthorRepository {
  abstract create(author: Author): Promise<Author>;
  abstract get(query: PaginationQueryParams): Promise<PaginationResult<Author>>;
  abstract getAll(): Promise<Author[]>;
  abstract getById(id: string): Promise<Author | null>;
  abstract update(id: string, author: Author): Promise<Author | null>;
  abstract delete(id: string): Promise<Author | null>;
}
