import { AbstractOrderRepository } from 'src/Domains/repositories/order.repository';
import { Wallet } from '../service/wallet';
import { DataSource, EntityManager } from 'typeorm';
import { EventsGateway } from '../gateway/events.gateway';
import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { timingSafeEqual } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { CreateOrderDto } from '../dto/order.dto';
import { Order } from 'src/Domains/entities/order.entity';
import {
  OrderQueryParams,
  PaginationQueryParams,
} from 'src/Commons/dtos/query-params.dto';
import { WebhookPaymentDto } from '../dto/webhook.dto';

@Injectable()
export class OrderUseCase {
  constructor(
    private readonly orderRepository: AbstractOrderRepository,
    private readonly wallet: Wallet,
    private readonly dataSource: DataSource,
    private readonly socket: EventsGateway,
    private readonly configService: ConfigService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {}

  async createOrderAndGetPayment(
    userId: string,
    createOrderDto: CreateOrderDto,
  ) {
    const { orderId, bookPrice, useOldOrder } =
      await this.dataSource.transaction(
        async (entityManager: EntityManager) => {
          const book = await entityManager.query<
            { id: string; price: string | number }[]
          >('SELECT id, price FROM books WHERE id = $1 FOR UPDATE', [
            createOrderDto.book_id,
          ]);
          if (book.length === 0)
            throw new NotFoundException('buku tidak ditemukan');

          const oldOrder = await entityManager.query<
            { id: string; payment_status: string | null }[]
          >(
            `SELECT id, payment_status FROM orders
             WHERE user_id = $1 AND book_id = $2
               AND payment_status IN ('completed', 'pending')
             ORDER BY created_at DESC LIMIT 1`,
            [userId, createOrderDto.book_id],
          );
          if (oldOrder.length > 0) {
            if (oldOrder[0].payment_status === 'completed')
              throw new ConflictException('buku sudah dibeli');

            return {
              orderId: oldOrder[0].id,
              bookPrice: 0,
              useOldOrder: true,
            };
          }

          const price = Number(book[0].price);
          if (!Number.isFinite(price) || price <= 0)
            throw new ConflictException('harga buku tidak valid');

          const order = new Order();
          Object.assign(order, createOrderDto);
          order.user_id = userId;
          const saved = await this.orderRepository.createWithTransaction(
            order,
            entityManager,
          );

          return {
            orderId: saved.id,
            bookPrice: price,
            useOldOrder: false,
          };
        },
      );

    if (useOldOrder) return { orderId };

    const order = await this.orderRepository.getById(orderId);

    try {
      const wallet = await this.wallet.getPayment(orderId, bookPrice);
      order.payment_status = 'pending';
      Object.assign(order, wallet);
      await this.orderRepository.update(orderId, order);
    } catch (error) {
      order.payment_status = 'failed';
      await this.orderRepository.update(orderId, order);
      const message =
        error instanceof Error ? error.message : 'penyebab tidak diketahui';
      this.logger.error(
        `Gagal meminta pembayaran order ${orderId}: ${message}`,
      );
      throw error;
    }

    return { orderId };
  }

  async getOrderDetailById(id: string, userId: string) {
    const order = await this.orderRepository.getById(id);
    this.verifyOrderOwner(order, userId);

    return await this.orderRepository.getOrderDetail(id);
  }

  private verifyOrderOwner(order: Order, userId: string): void {
    if (order.user_id !== userId)
      throw new NotFoundException('Order tidak ditemukan');
  }

  async getOrders(userId: string, orderQuery: OrderQueryParams) {
    return await this.orderRepository.get(userId, orderQuery);
  }

  async getStatus(orderId: string, userId: string) {
    const order = await this.orderRepository.getById(orderId);
    this.verifyOrderOwner(order, userId);

    let isUpdated = false;

    if (order.payment_status !== 'completed') {
      const amount = order.total_payment as number;
      const newPaymentStatus = await this.wallet.getPaymentStatus(
        orderId,
        amount,
      );
      if (newPaymentStatus && newPaymentStatus !== order.payment_status) {
        order.payment_status = newPaymentStatus;
        isUpdated = true;
      }
    }

    if (isUpdated) await this.orderRepository.update(orderId, order);

    return {
      paymentStatus: order.payment_status,
    };
  }

  async sendStatus(webhookDto: WebhookPaymentDto, signature?: string) {
    this.verifyWebhookSignature(signature);

    const order = await this.orderRepository.getById(webhookDto.order_id);
    const amount = order.total_payment as number;

    if (!Number.isFinite(amount) || amount <= 0)
      return { message: 'jumlah pembayaran belum tercatat' };

    const statusGateway = await this.wallet.getPaymentStatus(order.id, amount);
    if (statusGateway !== 'completed')
      return { message: 'pembayaran belum selesai' };

    if (order.payment_status !== 'completed') {
      order.payment_status = 'completed';
      await this.orderRepository.update(order.id, order);
      this.socket.sendOrderDetail(order.user_id, 'Pembayaran berhasil');
    }

    return { message: 'success' };
  }

  private verifyWebhookSignature(provided?: string): void {
    const secret = this.configService.get<string>('WEBHOOK_SECRET');
    if (!secret) return;

    const a = Buffer.from(provided ?? '');
    const b = Buffer.from(secret);
    const matches = a.length === b.length && timingSafeEqual(a, b);
    if (!matches)
      throw new UnauthorizedException('tanda tangan webhook tidak sah');
  }

  async getBoughtBook(userId: string, query: PaginationQueryParams) {
    return await this.orderRepository.getBoughtBook(userId, query);
  }
}
