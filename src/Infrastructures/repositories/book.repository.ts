import { InjectRepository } from '@nestjs/typeorm';
import { AbstractBookRepository } from 'src/Domains/repositories/book.repository';
import { BookTypeOrmEntity } from '../entities/book.entity';
import { DataSource, Repository } from 'typeorm';
import { Book } from 'src/Domains/entities/book.entitiy';
import { NotFoundException } from '@nestjs/common';
import { BookQueryParams } from 'src/Commons/dtos/query-params.dto';
import { BookResult, BooksResult } from 'src/Commons/interface/book';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { buildListQuery } from 'src/Commons/helpers/query.helper';

export class BookRepository extends AbstractBookRepository {
  constructor(
    @InjectRepository(BookTypeOrmEntity)
    private readonly bookModel: Repository<BookTypeOrmEntity>,
    private readonly dataSource: DataSource,
  ) {
    super();
  }

  async create(book: Book): Promise<Book> {
    return await this.bookModel.save(book);
  }

  async getById(id: string): Promise<Book | null> {
    const book = await this.bookModel.findOneBy({ id });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');

    return book;
  }

  async get(query: BookQueryParams): Promise<PaginationResult<BooksResult>> {
    const sql = `
    SELECT
    b.id, b.title, b.price, b.cover_url,
    c.name as category, a.name as author
    FROM books b
    JOIN categories c ON b.category_id = c.id
    JOIN authors a ON b.author_id = a.id
    `;

    const countSql = `
    SELECT
    COUNT(*)::int AS count
    FROM books b
    JOIN categories c ON b.category_id = c.id
    JOIN authors a ON b.author_id = a.id
    `;

    const { itemsSql, finalCountSql, replacements, page, limit } =
      buildListQuery({
        baseSql: sql,
        countSql,
        page: query.page,
        limit: query.limit,
        sort: query.sort,
        sortMap: {
          title: 'b.title',
          price: 'b.price',
          created_at: 'b.created_at',
        },
        search: query.search,
        searchField: query.searchField,
        searchMap: {
          title: 'b.title',
          category: 'c.name',
          author: 'a.name',
        },
        filters: {
          minPrice: query.minPrice,
          maxPrice: query.maxPrice,
          category_id: query.category_id,
        },
        filterHandlers: {
          minPrice: (value: number) => ({
            sql: 'price >= :minPrice',
            replacements: { minPrice: value },
          }),
          maxPrice: (value: number) => ({
            sql: 'price <= :maxPrice',
            replacements: { maxPrice: value },
          }),
          category_id: (value: string) => ({
            sql: 'category_id = :category_id',
            replacements: { category_id: value },
          }),
        },
      });

    const [escapedQuery, params] =
      this.dataSource.driver.escapeQueryWithParameters(itemsSql, replacements);
    const books = await this.bookModel.query<BooksResult[]>(
      escapedQuery,
      params,
    );

    const [escapedQueryCount, paramsCount] =
      this.dataSource.driver.escapeQueryWithParameters(
        finalCountSql,
        replacements,
      );
    const countRow = await this.bookModel.query<{ count: number }[]>(
      escapedQueryCount,
      paramsCount,
    );

    const totalItems = countRow[0].count;
    const totalPages = Math.ceil(totalItems / limit);

    const pagination: PaginationResult<BooksResult> = {
      items: books,
      meta: {
        limit,
        page,
        totalItems,
        totalPages,
      },
    };

    return pagination;
  }

  async getDetailById(id: string): Promise<BookResult> {
    const sql = `
    SELECT 
    b.title, 
    b.description, 
    b.price, 
    b.page, 
    b.year, 
    b.cover_url,
    c.name as category, a.name as author
    FROM books b
    JOIN categories c ON b.category_id = c.id
    JOIN authors a ON b.author_id = a.id
    WHERE b.id = $1
    `;

    const books = await this.bookModel.query<BookResult[]>(sql, [id]);
    if (books.length === 0) throw new NotFoundException('Buku tidak ditemukan');

    return books[0];
  }

  async update(id: string, book: Book): Promise<Book | null> {
    const updated = await this.bookModel.update({ id }, book);
    if (!updated.affected) throw new NotFoundException('Buku tidak ditemukan');

    return await this.getById(id);
  }

  async delete(id: string): Promise<Book | null> {
    const book = await this.getById(id);

    const deleted = await this.bookModel.delete({ id });
    if (!deleted.affected) throw new NotFoundException('Buku tidak ditemukan');

    return book;
  }
}
