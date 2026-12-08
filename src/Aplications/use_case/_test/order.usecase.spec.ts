import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { DataSource } from 'typeorm';
import {
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { OrderUseCase } from '../order.usecase';
import { AbstractOrderRepository } from 'src/Domains/repositories/order.repository';
import { Wallet } from 'src/Aplications/service/wallet';
import { EventsGateway } from 'src/Aplications/gateway/events.gateway';
import { CreateOrderDto } from 'src/Aplications/dto/order.dto';
import { WebhookPaymentDto } from 'src/Aplications/dto/webhook.dto';
import { Order } from 'src/Domains/entities/order.entity';
import {
  OrderQueryParams,
  PaginationQueryParams,
} from 'src/Commons/dtos/query-params.dto';
import { BooksResult } from 'src/Commons/interface/book';
import { OrderResult, OrdersResult } from 'src/Commons/interface/order';
import { WalletResponse } from 'src/Commons/interface/wallet';
import { PaginationResult } from 'src/Commons/results/pagination.result';

describe('OrderUseCase', () => {
  const mockOrderRepository = {
    createWithTransaction: jest.fn(),
    updateWithTransaction: jest.fn(),
    update: jest.fn(),
    getById: jest.fn(),
    getOrderDetail: jest.fn(),
    get: jest.fn(),
    isBought: jest.fn(),
    getBoughtBook: jest.fn(),
  };
  const mockEntityManager = {
    query: jest.fn(),
  };
  const mockDataSource = {
    transaction: jest.fn(),
  };
  const mockWallet = {
    getPayment: jest.fn(),
    getPaymentStatus: jest.fn(),
  };
  const mockSocket = {
    sendOrderDetail: jest.fn(),
  };
  const mockConfigService = {
    get: jest.fn(),
  };
  const mockLogger = {
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn(),
  };

  let usecase: OrderUseCase;
  let orderRepository: typeof mockOrderRepository;
  let dataSource: typeof mockDataSource;
  let wallet: typeof mockWallet;
  let socket: typeof mockSocket;
  let configService: typeof mockConfigService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderUseCase,
        {
          provide: AbstractOrderRepository,
          useValue: mockOrderRepository,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
        {
          provide: Wallet,
          useValue: mockWallet,
        },
        {
          provide: EventsGateway,
          useValue: mockSocket,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: WINSTON_MODULE_PROVIDER,
          useValue: mockLogger,
        },
      ],
    }).compile();

    usecase = module.get<OrderUseCase>(OrderUseCase);
    orderRepository = module.get(AbstractOrderRepository);
    dataSource = module.get(DataSource);
    wallet = module.get(Wallet);
    socket = module.get(EventsGateway);
    configService = module.get(ConfigService);

    dataSource.transaction.mockImplementation(
      (callback: (entityManager: typeof mockEntityManager) => unknown) =>
        callback(mockEntityManager),
    );
  });

  function mockQueryDatabase(book: unknown[], oldOrder: unknown[] = []) {
    mockEntityManager.query.mockImplementation((sql: string) => {
      if (sql.includes('FROM books')) return Promise.resolve(book);
      if (sql.includes('FROM orders')) return Promise.resolve(oldOrder);
      return Promise.resolve([]);
    });
  }

  describe('createOrderAndGetPayment', () => {
    it('should create order and return payment information', async () => {
      // Arrange
      const userId = 'user-123';
      const createOrderDto: CreateOrderDto = { book_id: 'book-123' };
      mockQueryDatabase([{ id: 'book-123', price: '100000' }]);

      const savedOrder = new Order();
      Object.assign(savedOrder, {
        id: 'order-123',
        book_id: 'book-123',
        user_id: userId,
      });
      orderRepository.createWithTransaction.mockResolvedValue(savedOrder);

      const order = new Order();
      Object.assign(order, { id: 'order-123', user_id: userId });
      orderRepository.getById.mockResolvedValue(order);

      const walletResponse: WalletResponse = {
        total_payment: 100000,
        payment_number: 'SAND.BOX.QRIS.EXAMPLE',
        expired_at: '2026-09-04 10:18:05.722+07',
      };
      wallet.getPayment.mockResolvedValue(walletResponse);

      // Action
      const result = await usecase.createOrderAndGetPayment(
        userId,
        createOrderDto,
      );

      // Assert
      expect(wallet.getPayment).toHaveBeenCalledWith('order-123', 100000);
      expect(orderRepository.update).toHaveBeenCalledWith('order-123', order);
      expect(order.payment_status).toEqual('pending');
      expect(order.total_payment).toEqual(100000);
      expect(result).toStrictEqual({ orderId: 'order-123' });
    });

    it('should reuse pending order without asking payment gateway again', async () => {
      // Arrange
      const userId = 'user-123';
      const createOrderDto: CreateOrderDto = { book_id: 'book-123' };
      mockQueryDatabase(
        [{ id: 'book-123', price: 100000 }],
        [{ id: 'order-lama', payment_status: 'pending' }],
      );

      // Action
      const result = await usecase.createOrderAndGetPayment(
        userId,
        createOrderDto,
      );

      // Assert
      expect(result).toStrictEqual({ orderId: 'order-lama' });
      expect(orderRepository.createWithTransaction).not.toHaveBeenCalled();
      expect(wallet.getPayment).not.toHaveBeenCalled();
    });

    it('should throw conflict when book is already bought', async () => {
      // Arrange
      mockQueryDatabase(
        [{ id: 'book-123', price: 100000 }],
        [{ id: 'order-lama', payment_status: 'completed' }],
      );

      // Action & Assert
      await expect(
        usecase.createOrderAndGetPayment('user-123', { book_id: 'book-123' }),
      ).rejects.toThrow(ConflictException);
      expect(wallet.getPayment).not.toHaveBeenCalled();
    });

    it('should throw not found when book does not exist', async () => {
      // Arrange
      mockQueryDatabase([]);

      // Action & Assert
      await expect(
        usecase.createOrderAndGetPayment('user-123', {
          book_id: 'book-tidak-ada',
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw conflict when price from database is not valid', async () => {
      // Arrange
      mockQueryDatabase([{ id: 'book-123', price: '0' }]);

      // Action & Assert
      await expect(
        usecase.createOrderAndGetPayment('user-123', { book_id: 'book-123' }),
      ).rejects.toThrow(ConflictException);
      expect(wallet.getPayment).not.toHaveBeenCalled();
    });

    it('should mark order as failed when payment gateway fails', async () => {
      // Arrange
      mockQueryDatabase([{ id: 'book-123', price: 100000 }]);
      const savedOrder = new Order();
      Object.assign(savedOrder, {
        id: 'order-123',
        book_id: 'book-123',
        user_id: 'user-123',
      });
      orderRepository.createWithTransaction.mockResolvedValue(savedOrder);

      const order = new Order();
      Object.assign(order, {
        id: 'order-123',
        user_id: 'user-123',
        total_payment: 100000,
      });
      orderRepository.getById.mockResolvedValue(order);

      wallet.getPayment.mockRejectedValue(new Error('gateway mati'));

      // Action & Assert
      await expect(
        usecase.createOrderAndGetPayment('user-123', { book_id: 'book-123' }),
      ).rejects.toThrow('gateway mati');
      expect(order.payment_status).toEqual('failed');
      expect(orderRepository.update).toHaveBeenCalledWith('order-123', order);
      expect(mockLogger.error).toHaveBeenCalled();
    });
  });

  describe('getOrderDetailById', () => {
    it('should get order detail of the owner', async () => {
      // Arrange
      const id = 'order-123';
      const userId = 'user-123';
      const order = new Order();
      Object.assign(order, { id, user_id: userId });
      orderRepository.getById.mockResolvedValue(order);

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
      orderRepository.getOrderDetail.mockResolvedValue(orderDetail);

      // Action
      const result = await usecase.getOrderDetailById(id, userId);

      // Assert
      expect(orderRepository.getOrderDetail).toHaveBeenCalledWith(id);
      expect(result).toStrictEqual(orderDetail);
    });

    it('should throw not found when order belongs to another user', async () => {
      // Arrange
      const order = new Order();
      Object.assign(order, { id: 'order-123', user_id: 'user-lain' });
      orderRepository.getById.mockResolvedValue(order);

      // Action & Assert
      await expect(
        usecase.getOrderDetailById('order-123', 'user-123'),
      ).rejects.toThrow(NotFoundException);
      expect(orderRepository.getOrderDetail).not.toHaveBeenCalled();
    });
  });

  describe('getOrders', () => {
    it('should get all orders of the user', async () => {
      // Arrange
      const userId = 'user-123';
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
      orderRepository.get.mockResolvedValue(orders);

      // Action
      const result = await usecase.getOrders(userId, query);

      // Assert
      expect(orderRepository.get).toHaveBeenCalledWith(userId, query);
      expect(result).toStrictEqual(orders);
    });
  });

  describe('getStatus', () => {
    it('should return payment status without asking gateway when already completed', async () => {
      // Arrange
      const order = new Order();
      Object.assign(order, {
        id: 'order-123',
        user_id: 'user-123',
        payment_status: 'completed',
        total_payment: 100000,
      });
      orderRepository.getById.mockResolvedValue(order);

      // Action
      const result = await usecase.getStatus('order-123', 'user-123');

      // Assert
      expect(wallet.getPaymentStatus).not.toHaveBeenCalled();
      expect(orderRepository.update).not.toHaveBeenCalled();
      expect(result).toStrictEqual({ paymentStatus: 'completed' });
    });

    it('should update payment status when gateway says it is completed', async () => {
      // Arrange
      const order = new Order();
      Object.assign(order, {
        id: 'order-123',
        user_id: 'user-123',
        payment_status: 'pending',
        total_payment: 100000,
      });
      orderRepository.getById.mockResolvedValue(order);
      wallet.getPaymentStatus.mockResolvedValue('completed');

      // Action
      const result = await usecase.getStatus('order-123', 'user-123');

      // Assert
      expect(wallet.getPaymentStatus).toHaveBeenCalledWith('order-123', 100000);
      expect(orderRepository.update).toHaveBeenCalledWith('order-123', order);
      expect(result).toStrictEqual({ paymentStatus: 'completed' });
    });

    it('should throw not found when order belongs to another user', async () => {
      // Arrange
      const order = new Order();
      Object.assign(order, {
        id: 'order-123',
        user_id: 'user-lain',
        payment_status: 'pending',
      });
      orderRepository.getById.mockResolvedValue(order);

      // Action & Assert
      await expect(usecase.getStatus('order-123', 'user-123')).rejects.toThrow(
        NotFoundException,
      );
      expect(wallet.getPaymentStatus).not.toHaveBeenCalled();
    });
  });

  describe('sendStatus', () => {
    const webhookDto: WebhookPaymentDto = {
      amount: 100000,
      order_id: 'order-123',
      project: 'toko-buku',
      status: 'completed',
      payment_method: 'qris',
      completed_at: '2026-09-04 10:18:05.722+07',
    };

    it('should complete order when gateway confirms payment', async () => {
      // Arrange
      configService.get.mockReturnValue(undefined);
      const order = new Order();
      Object.assign(order, {
        id: 'order-123',
        user_id: 'user-123',
        total_payment: 100000,
        payment_status: 'pending',
      });
      orderRepository.getById.mockResolvedValue(order);
      wallet.getPaymentStatus.mockResolvedValue('completed');

      // Action
      const result = await usecase.sendStatus(webhookDto);

      // Assert
      expect(wallet.getPaymentStatus).toHaveBeenCalledWith('order-123', 100000);
      expect(order.payment_status).toEqual('completed');
      expect(orderRepository.update).toHaveBeenCalledWith('order-123', order);
      expect(socket.sendOrderDetail).toHaveBeenCalledWith(
        'user-123',
        'Pembayaran berhasil',
      );
      expect(result).toStrictEqual({ message: 'success' });
    });

    it('should not use status from webhook body', async () => {
      // Arrange
      configService.get.mockReturnValue(undefined);
      const order = new Order();
      Object.assign(order, {
        id: 'order-123',
        user_id: 'user-123',
        total_payment: 100000,
        payment_status: 'pending',
      });
      orderRepository.getById.mockResolvedValue(order);
      wallet.getPaymentStatus.mockResolvedValue('pending');

      // Action
      const result = await usecase.sendStatus(webhookDto);

      // Assert
      expect(order.payment_status).toEqual('pending');
      expect(orderRepository.update).not.toHaveBeenCalled();
      expect(socket.sendOrderDetail).not.toHaveBeenCalled();
      expect(result).toStrictEqual({ message: 'pembayaran belum selesai' });
    });

    it('should tell when payment amount is not recorded yet', async () => {
      // Arrange
      configService.get.mockReturnValue(undefined);
      const order = new Order();
      Object.assign(order, {
        id: 'order-123',
        user_id: 'user-123',
        total_payment: 0,
        payment_status: 'pending',
      });
      orderRepository.getById.mockResolvedValue(order);

      // Action
      const result = await usecase.sendStatus(webhookDto);

      // Assert
      expect(wallet.getPaymentStatus).not.toHaveBeenCalled();
      expect(result).toStrictEqual({
        message: 'jumlah pembayaran belum tercatat',
      });
    });

    it('should reject webhook with invalid signature', async () => {
      // Arrange
      configService.get.mockReturnValue('rahasia-webhook');

      // Action & Assert
      await expect(
        usecase.sendStatus(webhookDto, 'tanda-tangan-salah'),
      ).rejects.toThrow(UnauthorizedException);
      expect(orderRepository.getById).not.toHaveBeenCalled();
    });

    it('should accept webhook with valid signature', async () => {
      // Arrange
      configService.get.mockReturnValue('rahasia-webhook');
      const order = new Order();
      Object.assign(order, {
        id: 'order-123',
        user_id: 'user-123',
        total_payment: 100000,
        payment_status: 'completed',
      });
      orderRepository.getById.mockResolvedValue(order);
      wallet.getPaymentStatus.mockResolvedValue('completed');

      // Action
      const result = await usecase.sendStatus(webhookDto, 'rahasia-webhook');

      // Assert
      expect(orderRepository.update).not.toHaveBeenCalled();
      expect(result).toStrictEqual({ message: 'success' });
    });
  });

  describe('getBoughtBook', () => {
    it('should get all books bought by user', async () => {
      // Arrange
      const userId = 'user-123';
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
      orderRepository.getBoughtBook.mockResolvedValue(books);

      // Action
      const result = await usecase.getBoughtBook(userId, query);

      // Assert
      expect(orderRepository.getBoughtBook).toHaveBeenCalledWith(userId, query);
      expect(result).toStrictEqual(books);
    });
  });

  describe('createOrderAndGetPayment (failed)', () => {
    it('should propagate error when transaction fails and never call gateway', async () => {
      // Arrange
      dataSource.transaction.mockRejectedValue(new Error('koneksi DB putus'));

      // Action & Assert
      await expect(
        usecase.createOrderAndGetPayment('user-123', { book_id: 'book-123' }),
      ).rejects.toThrow('koneksi DB putus');
      expect(mockEntityManager.query).not.toHaveBeenCalled();
      expect(wallet.getPayment).not.toHaveBeenCalled();
      expect(orderRepository.update).not.toHaveBeenCalled();
    });

    it('should mark order failed and log unknown cause when gateway throws non error', async () => {
      // Arrange
      mockQueryDatabase([{ id: 'book-123', price: 100000 }]);
      const savedOrder = new Order();
      Object.assign(savedOrder, {
        id: 'order-123',
        book_id: 'book-123',
        user_id: 'user-123',
      });
      orderRepository.createWithTransaction.mockResolvedValue(savedOrder);

      const order = new Order();
      Object.assign(order, {
        id: 'order-123',
        user_id: 'user-123',
        total_payment: 100000,
      });
      orderRepository.getById.mockResolvedValue(order);
      wallet.getPayment.mockRejectedValue('gateway timeout');

      // Action & Assert
      await expect(
        usecase.createOrderAndGetPayment('user-123', { book_id: 'book-123' }),
      ).rejects.toBe('gateway timeout');
      expect(order.payment_status).toEqual('failed');
      expect(orderRepository.update).toHaveBeenCalledWith('order-123', order);
      expect(mockLogger.error).toHaveBeenCalledWith(
        expect.stringContaining('penyebab tidak diketahui'),
      );
    });
  });

  describe('getOrderDetailById (failed)', () => {
    it('should propagate not found from repository', async () => {
      // Arrange
      orderRepository.getById.mockRejectedValue(
        new NotFoundException('Order tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        usecase.getOrderDetailById('order-tidak-ada', 'user-123'),
      ).rejects.toThrow(NotFoundException);
      expect(orderRepository.getOrderDetail).not.toHaveBeenCalled();
    });
  });

  describe('getOrders (empty result)', () => {
    it('should return empty pagination when user has no order', async () => {
      // Arrange
      const query: OrderQueryParams = {
        page: 1,
        limit: 10,
        payment_status: 'completed',
      };
      const empty: PaginationResult<OrdersResult> = {
        meta: { page: 1, limit: 10, totalPages: 0, totalItems: 0 },
        items: [],
      };
      orderRepository.get.mockResolvedValue(empty);

      // Action
      const result = await usecase.getOrders('user-123', query);

      // Assert
      expect(result).toStrictEqual(empty);
      expect(result.items).toHaveLength(0);
    });
  });

  describe('getStatus (failed)', () => {
    it('should propagate error when gateway cannot be reached', async () => {
      // Arrange
      const order = new Order();
      Object.assign(order, {
        id: 'order-123',
        user_id: 'user-123',
        payment_status: 'pending',
        total_payment: 100000,
      });
      orderRepository.getById.mockResolvedValue(order);
      wallet.getPaymentStatus.mockRejectedValue(
        new Error('gateway tidak merespons'),
      );

      // Action & Assert
      await expect(usecase.getStatus('order-123', 'user-123')).rejects.toThrow(
        'gateway tidak merespons',
      );
      expect(orderRepository.update).not.toHaveBeenCalled();
    });

    it('should not update when gateway returns the same status', async () => {
      // Arrange
      const order = new Order();
      Object.assign(order, {
        id: 'order-123',
        user_id: 'user-123',
        payment_status: 'pending',
        total_payment: 100000,
      });
      orderRepository.getById.mockResolvedValue(order);
      wallet.getPaymentStatus.mockResolvedValue('pending');

      // Action
      const result = await usecase.getStatus('order-123', 'user-123');

      // Assert
      expect(orderRepository.update).not.toHaveBeenCalled();
      expect(result).toStrictEqual({ paymentStatus: 'pending' });
    });
  });

  describe('sendStatus (failed)', () => {
    const webhookDto: WebhookPaymentDto = {
      amount: 100000,
      order_id: 'order-123',
      project: 'toko-buku',
      status: 'completed',
      payment_method: 'qris',
      completed_at: '2026-09-04 10:18:05.722+07',
    };

    it('should propagate not found when order does not exist', async () => {
      // Arrange
      configService.get.mockReturnValue(undefined);
      orderRepository.getById.mockRejectedValue(
        new NotFoundException('Order tidak ditemukan'),
      );

      // Action & Assert
      await expect(usecase.sendStatus(webhookDto)).rejects.toThrow(
        NotFoundException,
      );
      expect(wallet.getPaymentStatus).not.toHaveBeenCalled();
    });

    it('should not touch gateway when payment amount is not a number', async () => {
      // Arrange
      configService.get.mockReturnValue(undefined);
      const order = new Order();
      Object.assign(order, {
        id: 'order-123',
        user_id: 'user-123',
        total_payment: Number.NaN,
        payment_status: 'pending',
      });
      orderRepository.getById.mockResolvedValue(order);

      // Action
      const result = await usecase.sendStatus(webhookDto);

      // Assert
      expect(wallet.getPaymentStatus).not.toHaveBeenCalled();
      expect(orderRepository.update).not.toHaveBeenCalled();
      expect(result).toStrictEqual({
        message: 'jumlah pembayaran belum tercatat',
      });
    });
  });

  describe('getBoughtBook (empty result)', () => {
    it('should return empty pagination when user bought nothing', async () => {
      // Arrange
      const empty: PaginationResult<BooksResult> = {
        meta: { page: 1, limit: 10, totalPages: 0, totalItems: 0 },
        items: [],
      };
      orderRepository.getBoughtBook.mockResolvedValue(empty);

      // Action
      const result = await usecase.getBoughtBook('user-123', {
        page: 1,
        limit: 10,
      });

      // Assert
      expect(result).toStrictEqual(empty);
      expect(result.items).toHaveLength(0);
    });
  });
});
