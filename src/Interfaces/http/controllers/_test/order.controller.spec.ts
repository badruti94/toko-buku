import { Test, TestingModule } from '@nestjs/testing';
import { OrderController } from '../order.controller';
import { OrderUseCase } from 'src/Aplications/use_case/order.usecase';
import { CreateOrderDto } from 'src/Aplications/dto/order.dto';
import { WebhookPaymentDto } from 'src/Aplications/dto/webhook.dto';
import { HttpOkDto } from 'src/Aplications/dto';
import {
  OrderQueryParams,
  PaginationQueryParams,
} from 'src/Commons/dtos/query-params.dto';
import type { RequestWithUser } from 'src/Commons/interface/auth';
import { BooksResult } from 'src/Commons/interface/book';
import { OrderResult, OrdersResult } from 'src/Commons/interface/order';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import { IdParamsSchema, paginationSchema } from 'src/Interfaces/validations';
import {
  createOrderSchema,
  ordersQuerySchema,
  webhookPaymentSchema,
} from 'src/Interfaces/validations/order.validation';
type Handler = (...args: never[]) => unknown;
const proto = OrderController.prototype as unknown as Record<string, Handler>;

describe('OrderController', () => {
  const mockOrderUseCase = {
    createOrderAndGetPayment: jest.fn(),
    getOrders: jest.fn(),
    getBoughtBook: jest.fn(),
    getOrderDetailById: jest.fn(),
    getStatus: jest.fn(),
    sendStatus: jest.fn(),
  };

  let controller: OrderController;
  let usecase: typeof mockOrderUseCase;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [
        {
          provide: OrderUseCase,
          useValue: mockOrderUseCase,
        },
      ],
    }).compile();

    controller = module.get<OrderController>(OrderController);
    usecase = module.get(OrderUseCase);
  });

  const requestWithUser = {
    user: { id: 'user-123', role: 'user' },
  } as unknown as RequestWithUser;

  describe('POST /orders', () => {
    it('should create order and return payment information', async () => {
      // Arrange
      const createOrderDto: CreateOrderDto = {
        book_id: 'book-123',
      };
      const payment: { orderId: string } = { orderId: 'order-123' };
      const httpResponseOk: HttpOkDto<{ orderId: string }> = {
        message: 'Order berhasil dibuat',
        data: payment,
      };
      usecase.createOrderAndGetPayment.mockResolvedValue(payment);

      // Action
      const result = await controller.createOrder(
        createOrderDto,
        requestWithUser,
      );

      // Assert
      expect(usecase.createOrderAndGetPayment).toHaveBeenCalledWith(
        'user-123',
        createOrderDto,
      );
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('GET /orders', () => {
    it('should return list of orders', async () => {
      // Arrange
      const query: OrderQueryParams = {
        page: 1,
        limit: 10,
        payment_status: 'pending',
      };
      const orders: PaginationResult<OrdersResult> = {
        meta: { page: 1, limit: 10, totalPages: 1, totalItems: 1 },
        items: [
          {
            id: 'order-123',
            title: 'Majalah Bobo',
            total_payment: 100000,
            payment_status: 'pending',
            created_at: '2026-09-04 10:18:05.722+07',
          },
        ],
      };
      const httpResponseOk: HttpOkDto<PaginationResult<OrdersResult>> = {
        message: 'Daftar order berhasil didapatkan',
        data: orders,
      };
      usecase.getOrders.mockResolvedValue(orders);

      // Action
      const result = await controller.getOrders(query, requestWithUser);

      // Assert
      expect(usecase.getOrders).toHaveBeenCalledWith('user-123', query);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('GET /orders/bought-book', () => {
    it('should return list of bought books', async () => {
      // Arrange
      const query: PaginationQueryParams = {
        page: 1,
        limit: 10,
      };
      const books: PaginationResult<BooksResult> = {
        meta: { page: 1, limit: 10, totalPages: 1, totalItems: 1 },
        items: [
          {
            id: 'book-123',
            title: 'Majalah Bobo',
            price: 10000,
            cover_url: 'https://img.gg/majalahbobo',
            author: 'Budi Setiadi',
            category: 'Technology',
          },
        ],
      };
      const httpResponseOk: HttpOkDto<PaginationResult<BooksResult>> = {
        message: 'Daftar buku yang telah dibeli berhasil didapatkan',
        data: books,
      };
      usecase.getBoughtBook.mockResolvedValue(books);

      // Action
      const result = await controller.getBoughtBook(query, requestWithUser);

      // Assert
      expect(usecase.getBoughtBook).toHaveBeenCalledWith('user-123', query);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('GET /orders/:id', () => {
    it('should return order detail', async () => {
      // Arrange
      const id = 'order-123';
      const orderDetail: OrderResult = {
        id,
        book_id: 'book-123',
        title: 'Majalah Bobo',
        price: 10000,
        total_payment: 100000,
        payment_number: 'SAND.BOX.QRIS.EXAMPLE',
        expired_at: '2026-09-04 10:18:05.722+07',
        payment_status: 'pending',
      };
      const httpResponseOk: HttpOkDto<OrderResult> = {
        message: 'Data order berhasil didapatkan',
        data: orderDetail,
      };
      usecase.getOrderDetailById.mockResolvedValue(orderDetail);

      // Action
      const result = await controller.getOrderDetail(id, requestWithUser);

      // Assert
      expect(usecase.getOrderDetailById).toHaveBeenCalledWith(id, 'user-123');
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('GET /orders/:id/status', () => {
    it('should return order payment status', async () => {
      // Arrange
      const id = 'order-123';
      const status: { paymentStatus: string } = { paymentStatus: 'pending' };
      const httpResponseOk: HttpOkDto<{ paymentStatus: string | undefined }> = {
        message: 'Status berhasil didapatkan',
        data: status,
      };
      usecase.getStatus.mockResolvedValue(status);

      // Action
      const result = await controller.getStatus(id, requestWithUser);

      // Assert
      expect(usecase.getStatus).toHaveBeenCalledWith(id, 'user-123');
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('POST /orders/webhook/payment', () => {
    it('should pass webhook payment to use case with its signature', async () => {
      // Arrange
      const webhookDto: WebhookPaymentDto = {
        amount: 100000,
        order_id: 'order-123',
        project: 'toko-buku',
        status: 'completed',
        payment_method: 'qris',
        completed_at: '2026-09-04 10:18:05.722+07',
      };
      const httpResponseOk: HttpOkDto<null> = {
        message: 'success',
        data: null,
      };
      usecase.sendStatus.mockResolvedValue({ message: 'success' });

      // Action
      const result = await controller.webhookPayment(
        webhookDto,
        'rahasia-webhook',
      );

      // Assert
      expect(usecase.sendStatus).toHaveBeenCalledWith(
        webhookDto,
        'rahasia-webhook',
      );
      expect(result).toStrictEqual(httpResponseOk);
    });

    it('should pass webhook payment without signature when header is absent', async () => {
      // Arrange
      const webhookDto: WebhookPaymentDto = {
        amount: 100000,
        order_id: 'order-123',
        project: 'toko-buku',
        status: 'completed',
        payment_method: 'qris',
        completed_at: '2026-09-04 10:18:05.722+07',
      };
      const httpResponseOk: HttpOkDto<null> = {
        message: 'pembayaran belum selesai',
        data: null,
      };
      usecase.sendStatus.mockResolvedValue({
        message: 'pembayaran belum selesai',
      });

      // Action
      const result = await controller.webhookPayment(webhookDto);

      // Assert
      expect(usecase.sendStatus).toHaveBeenCalledWith(webhookDto, undefined);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  const reflector = new Reflector();
  const guardList = (handler: Handler): string[] =>
    (reflector.get<Handler[]>('__guards__', handler) ?? []).map(
      (guard) => guard.name,
    );
  const bookUuid = '50bad21d-2fae-43e5-a95e-2eeca8d8d21f';

  describe('endpoint authorization', () => {
    it('should only allow user role on order endpoints', () => {
      // Assert
      expect(reflector.get(Roles, proto.createOrder)).toEqual(['user']);
      expect(reflector.get(Roles, proto.getOrders)).toEqual(['user']);
      expect(reflector.get(Roles, proto.getOrderDetail)).toEqual(['user']);
      expect(reflector.get(Roles, proto.getStatus)).toEqual(['user']);
      expect(guardList(proto.getOrderDetail)).toStrictEqual([
        'JwtAuthGuard',
        'RolesGuard',
      ]);
    });

    it('should protect bought books with jwt and no special role', () => {
      // Assert
      expect(guardList(proto.getBoughtBook)).toStrictEqual(['JwtAuthGuard']);
      expect(reflector.get(Roles, proto.getBoughtBook)).toBeUndefined();
    });

    it('should keep webhook public and rely on x-webhook-secret header', () => {
      // Assert
      expect(reflector.get(Roles, proto.webhookPayment)).toBeUndefined();
      expect(guardList(proto.webhookPayment)).toStrictEqual([]);
    });
  });

  describe('reject invalid input', () => {
    it('should reject empty body and book_id that is not uuid', () => {
      // Arrange
      const pipe = new ZodValidationPipe(createOrderSchema);

      // Action & Assert
      expect(() => {
        pipe.transform({});
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({ book_id: 'book-123' });
      }).toThrow(BadRequestException);
    });

    it('should drop amount sent by client so price cannot be chosen', () => {
      // Arrange
      const pipe = new ZodValidationPipe(createOrderSchema);

      // Action & Assert
      expect(pipe.transform({ book_id: bookUuid, amount: 1 })).toStrictEqual({
        book_id: bookUuid,
      });
    });

    it('should reject unknown payment_status and out of range pagination', () => {
      // Arrange
      const pipe = new ZodValidationPipe(ordersQuerySchema);

      // Action & Assert
      expect(() => {
        pipe.transform({ payment_status: 'refunded' });
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({ page: 0 });
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({ limit: 101 });
      }).toThrow(BadRequestException);
      expect(pipe.transform({ payment_status: 'pending' })).toStrictEqual({
        page: 1,
        limit: 10,
        payment_status: 'pending',
      });
    });

    it('should reject webhook body without order_id and with negative amount', () => {
      // Arrange
      const pipe = new ZodValidationPipe(webhookPaymentSchema);

      // Action & Assert
      expect(() => {
        pipe.transform({});
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({ order_id: 'bukan-uuid' });
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({ order_id: bookUuid, amount: -1 });
      }).toThrow(BadRequestException);
      expect(
        pipe.transform({ order_id: bookUuid, amount: 1000 }),
      ).toStrictEqual({ order_id: bookUuid, amount: 1000 });
    });

    it('should reject id and pagination that are not valid', () => {
      // Arrange
      const pipeId = new ZodValidationPipe(IdParamsSchema);
      const pipePagination = new ZodValidationPipe(paginationSchema);

      // Action & Assert
      expect(() => {
        pipeId.transform('order-123');
      }).toThrow(BadRequestException);
      expect(() => {
        pipePagination.transform({ page: 0, limit: 10 });
      }).toThrow(BadRequestException);
    });
  });

  describe('failure path (use case error propagated)', () => {
    const payloadWebhook: WebhookPaymentDto = {
      amount: 100000,
      order_id: '50bad21d-2fae-43e5-a95e-2eeca8d8d21f',
      project: 'toko-buku',
      status: 'completed',
      payment_method: 'qris',
      completed_at: '2026-09-04 10:18:05.722+07',
    };

    it('should propagate conflict when book was already bought', async () => {
      // Arrange
      usecase.createOrderAndGetPayment.mockRejectedValue(
        new ConflictException('Buku sudah dibeli'),
      );

      // Action & Assert
      await expect(
        controller.createOrder({ book_id: bookUuid }, requestWithUser),
      ).rejects.toThrow(ConflictException);
    });

    it('should propagate error when orders cannot be read', async () => {
      // Arrange
      usecase.getOrders.mockRejectedValue(new Error('DB putus'));

      // Action & Assert
      await expect(
        controller.getOrders(
          { page: 1, limit: 10, payment_status: '' },
          requestWithUser,
        ),
      ).rejects.toThrow('DB putus');
    });

    it('should propagate error when bought books cannot be read', async () => {
      // Arrange
      usecase.getBoughtBook.mockRejectedValue(new Error('DB putus'));

      // Action & Assert
      await expect(
        controller.getBoughtBook({ page: 1, limit: 10 }, requestWithUser),
      ).rejects.toThrow('DB putus');
    });

    it('should propagate not found on order detail and status', async () => {
      // Arrange
      usecase.getOrderDetailById.mockRejectedValue(
        new NotFoundException('Order tidak ditemukan'),
      );
      usecase.getStatus.mockRejectedValue(
        new NotFoundException('Order tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        controller.getOrderDetail('order-tidak-ada', requestWithUser),
      ).rejects.toThrow(NotFoundException);
      await expect(
        controller.getStatus('order-tidak-ada', requestWithUser),
      ).rejects.toThrow(NotFoundException);
    });

    it('should propagate unauthorized when webhook signature is wrong', async () => {
      // Arrange
      usecase.sendStatus.mockRejectedValue(
        new UnauthorizedException('Tanda tangan tidak valid'),
      );

      // Action & Assert
      await expect(
        controller.webhookPayment(payloadWebhook, 'tanda-tangan-salah'),
      ).rejects.toThrow(UnauthorizedException);
      expect(usecase.sendStatus).toHaveBeenCalledWith(
        payloadWebhook,
        'tanda-tangan-salah',
      );
    });
  });
});
