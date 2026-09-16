import { AbstractOrderRepository } from 'src/Domains/repositories/order.repository';
import { Wallet } from '../service/wallet';
import { DataSource, EntityManager } from 'typeorm';
import { EventsGateway } from '../gateway/events.gateway';
import { ConflictException, Inject, Injectable } from '@nestjs/common';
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
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {}

  async createOrderAndGetPayment(
    userId: string,
    createOrderDto: CreateOrderDto,
  ) {
    return await this.dataSource.transaction(
      async (entityManager: EntityManager) => {
        const isBought = await this.orderRepository.isBought(
          userId,
          createOrderDto.book_id,
        );
        if (isBought) throw new ConflictException('Buku sudah dibeli');

        let order = new Order();
        Object.assign(order, createOrderDto);
        order.user_id = userId;
        order = await this.orderRepository.createWithTransaction(
          order,
          entityManager,
        );

        const wallet = await this.wallet.getPayment(
          order.id,
          createOrderDto.amount,
        );
        order.payment_status = 'pending';
        Object.assign(order, wallet);

        await this.orderRepository.updateWithTransaction(
          order.id,
          order,
          entityManager,
        );

        return { orderId: order.id };
      },
    );
  }

  async getOrderDetailById(id: string) {
    return await this.orderRepository.getOrderDetail(id);
  }

  async getOrders(userId: string, orderQuery: OrderQueryParams) {
    return await this.orderRepository.get(userId, orderQuery);
  }

  async getStatus(orderId: string) {
    const order = await this.orderRepository.getById(orderId);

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

  async sendStatus(webhookDto: WebhookPaymentDto) {
    const order = await this.orderRepository.getById(webhookDto.order_id);
    order.payment_status = webhookDto.status;

    await this.orderRepository.update(order.id, order);
    this.socket.sendOrderDetail(order.user_id, 'Pembayaran berhasil');

    return { message: 'success' };
  }

  async getBoughtBook(userId: string, query: PaginationQueryParams) {
    return await this.orderRepository.getBoughtBook(userId, query);
  }
}
