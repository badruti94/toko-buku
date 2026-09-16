import { InjectRepository } from '@nestjs/typeorm';
import { AbstractAuthorRepository } from 'src/Domains/repositories/author.repository';
import { AuthorTypeOrmEntity } from '../entities/author.entity';
import { DataSource, Repository } from 'typeorm';
import { Author } from 'src/Domains/entities/author.entity';
import { NotFoundException } from '@nestjs/common';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { buildListQuery } from 'src/Commons/helpers/query.helper';
import { PaginationQueryParams } from 'src/Commons/dtos/query-params.dto';

export class AuthorRepository extends AbstractAuthorRepository {
  constructor(
    @InjectRepository(AuthorTypeOrmEntity)
    private readonly authorModel: Repository<AuthorTypeOrmEntity>,
    private readonly dataSource: DataSource,
  ) {
    super();
  }

  async create(author: Author): Promise<Author> {
    return await this.authorModel.save(author);
  }

  async getAll(): Promise<Author[]> {
    return await this.authorModel.find({ order: { name: 'asc' } });
  }

  async get(query: PaginationQueryParams): Promise<PaginationResult<Author>> {
    const sql = `SELECT * FROM authors`;
    const countSql = `SELECT COUNT(*)::int as count FROM authors`;

    const { itemsSql, finalCountSql, replacements, page, limit } =
      buildListQuery({
        baseSql: sql,
        countSql,
        page: query.page,
        limit: query.limit,
        sort: 'name:asc',
        sortMap: {
          name: 'name',
        },
      });

    const [escapedQuery, params] =
      this.dataSource.driver.escapeQueryWithParameters(itemsSql, replacements);
    const authors = await this.authorModel.query<Author[]>(
      escapedQuery,
      params,
    );

    const [escapedQueryCount, paramsCount] =
      this.dataSource.driver.escapeQueryWithParameters(
        finalCountSql,
        replacements,
      );
    const countRow = await this.authorModel.query<{ count: number }[]>(
      escapedQueryCount,
      paramsCount,
    );

    const totalItems = countRow[0].count;
    const totalPages = Math.ceil(totalItems / limit);

    const pagination: PaginationResult<Author> = {
      items: authors,
      meta: {
        page,
        limit,
        totalItems,
        totalPages,
      },
    };

    return pagination;
  }

  async getById(id: string): Promise<Author | null> {
    const author = await this.authorModel.findOneBy({ id });
    if (!author) throw new NotFoundException('Author tidak ditemukan');

    return author;
  }

  async update(id: string, author: Author): Promise<Author | null> {
    const updated = await this.authorModel.update({ id }, author);
    if (!updated.affected)
      throw new NotFoundException('author tidak ditemukan');

    return await this.getById(id);
  }

  async delete(id: string): Promise<Author | null> {
    const author = await this.getById(id);

    const deleted = await this.authorModel.delete({ id });
    if (!deleted.affected)
      throw new NotFoundException('author tidak ditemukan');

    return author;
  }
}
