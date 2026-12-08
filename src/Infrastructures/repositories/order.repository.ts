import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AbstractOrderRepository } from 'src/Domains/repositories/order.repository';
import { OrderTypeOrmEntity } from '../entities/order.entity';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { Order } from 'src/Domains/entities/order.entity';
import { OrderResult, OrdersResult } from 'src/Commons/interface/order';
import {
  OrderQueryParams,
  PaginationQueryParams,
} from 'src/Commons/dtos/query-params.dto';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { buildListQuery } from 'src/Commons/helpers/query.helper';
import { BooksResult } from 'src/Commons/interface/book';

@Injectable()
export class OrderRepository extends AbstractOrderRepository {
  constructor(
    @InjectRepository(OrderTypeOrmEntity)
    private readonly orderModel: Repository<OrderTypeOrmEntity>,
    private readonly dataSource: DataSource,
  ) {
    super();
  }

  async createWithTransaction(
    order: Order,
    entityManager: EntityManager,
  ): Promise<Order> {
    const orderEntity = new OrderTypeOrmEntity();
    orderEntity.user_id = order.user_id;
    orderEntity.book_id = order.book_id;

    return await entityManager.save(orderEntity);
  }

  async getById(id: string): Promise<Order> {
    const order = await this.orderModel.findOneBy({ id });
    if (!order) throw new NotFoundException('Order tidak ditemukan');
    return order;
  }

  async update(id: string, order: Order): Promise<void> {
    const updated = await this.orderModel.update({ id }, order);
    if (!updated.affected) throw new NotFoundException('Order tidak ditemukan');
  }

  async updateWithTransaction(
    id: string,
    order: Order,
    entityManager: EntityManager,
  ): Promise<void> {
    const updated = await entityManager.update(
      OrderTypeOrmEntity,
      { id },
      order,
    );
    if (!updated.affected) throw new NotFoundException('Order tidak ditemukan');
  }

  async getOrderDetail(id: string): Promise<OrderResult> {
    const sql = `SELECT 
        o.id,
        b.id as book_id,
        b.title,
        b.price,
        o.total_payment,
        o.payment_number,
        o.expired_at,
        o.payment_status 
        FROM
        orders o
        JOIN books b ON o.book_id = b.id
        WHERE o.id = $1;
    `;

    const orders = await this.orderModel.query<OrderResult[]>(sql, [id]);
    if (orders.length === 0)
      throw new NotFoundException('Order tidak ditemukan');
    return orders[0];
  }

  async get(
    userId: string,
    query: OrderQueryParams,
  ): Promise<PaginationResult<OrdersResult>> {
    const sql = `
        SELECT 
        o.id,
        b.title,
        o.total_payment,
        o.payment_status,
        o.created_at
        FROM orders o
        JOIN books b ON o.book_id = b.id
    `;
    const countSql = `
        SELECT 
        COUNT(*)::int as count
        FROM orders o
        JOIN books b ON o.book_id = b.id
        `;

    const { itemsSql, finalCountSql, page, limit, replacements } =
      buildListQuery({
        baseSql: sql,
        countSql,
        page: query.page,
        limit: query.limit,
        sort: 'created_at:desc',
        sortMap: {
          created_at: 'o.created_at',
        },
        filters: {
          payment_status: query.payment_status,
          user_id: userId,
        },
        filterHandlers: {
          payment_status: (value: string) => ({
            sql: 'o.payment_status = :payment_status',
            replacements: { payment_status: value },
          }),
          user_id: (value: string) => ({
            sql: 'o.user_id = :user_id',
            replacements: { user_id: value },
          }),
        },
      });

    const [escapedQuery, parameters] =
      this.dataSource.driver.escapeQueryWithParameters(itemsSql, replacements);
    const orders = await this.orderModel.query<OrdersResult[]>(
      escapedQuery,
      parameters,
    );

    const [escapedQueryCount, parametersCount] =
      this.dataSource.driver.escapeQueryWithParameters(
        finalCountSql,
        replacements,
      );
    const countRow = await this.orderModel.query<{ count: number }[]>(
      escapedQueryCount,
      parametersCount,
    );

    const totalItems = Number(countRow[0]?.count ?? 0);
    const totalPages = limit > 0 ? Math.ceil(totalItems / limit) : 0;

    const pagination: PaginationResult<OrdersResult> = {
      items: orders,
      meta: {
        page,
        limit,
        totalItems,
        totalPages,
      },
    };

    return pagination;
  }

  async isBought(userId: string, bookId: string): Promise<boolean> {
    return await this.orderModel.existsBy({
      user_id: userId,
      book_id: bookId,
      payment_status: 'completed',
    });
  }

  async getBoughtBook(
    userId: string,
    query: PaginationQueryParams,
  ): Promise<PaginationResult<BooksResult>> {
    const sql = `
        SELECT
        b.id, b.title, b.price, b.cover_url,
        c.name as category, a.name as author
        FROM orders o
        JOIN books b ON o.book_id = b.id
        JOIN categories c ON b.category_id = c.id
        JOIN authors a ON b.author_id = a.id
    `;
    const countSql = `
      SELECT
      COUNT(*)::int AS count
      FROM orders o
      JOIN books b ON o.book_id = b.id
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
          created_at: 'o.created_at',
        },
        filters: {
          user_id: userId,
          payment_status: 'completed',
        },
        filterHandlers: {
          user_id: (value: string) => ({
            sql: 'o.user_id = :user_id',
            replacements: { user_id: value },
          }),
          payment_status: (value: string) => ({
            sql: 'o.payment_status = :payment_status',
            replacements: { payment_status: value },
          }),
        },
      });

    const [escapedQuery, parameters] =
      this.dataSource.driver.escapeQueryWithParameters(itemsSql, replacements);
    const books = await this.orderModel.query<BooksResult[]>(
      escapedQuery,
      parameters,
    );

    const [escapedQueryCount, parametersCount] =
      this.dataSource.driver.escapeQueryWithParameters(
        finalCountSql,
        replacements,
      );
    const countRow = await this.orderModel.query<{ count: number }[]>(
      escapedQueryCount,
      parametersCount,
    );

    const totalItems = countRow[0]?.count;
    const totalPages = Math.ceil(totalItems / limit);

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
}
