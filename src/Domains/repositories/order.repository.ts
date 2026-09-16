import { EntityManager } from 'typeorm';
import { Order } from '../entities/order.entity';
import { OrderResult, OrdersResult } from 'src/Commons/interface/order';
import {
  OrderQueryParams,
  PaginationQueryParams,
} from 'src/Commons/dtos/query-params.dto';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { BooksResult } from 'src/Commons/interface/book';

export abstract class AbstractOrderRepository {
  abstract createWithTransaction(
    order: Order,
    entityManager: EntityManager,
  ): Promise<Order>;
  abstract updateWithTransaction(
    id: string,
    order: Order,
    entityManager: EntityManager,
  ): Promise<void>;
  abstract update(id: string, order: Order): Promise<void>;
  abstract getById(id: string): Promise<Order>;
  abstract getOrderDetail(id: string): Promise<OrderResult>;
  abstract get(
    userId: string,
    query: OrderQueryParams,
  ): Promise<PaginationResult<OrdersResult>>;
  abstract isBought(userId: string, bookId: string): Promise<boolean>;
  abstract getBoughtBook(
    userId: string,
    query: PaginationQueryParams,
  ): Promise<PaginationResult<BooksResult>>;
}
