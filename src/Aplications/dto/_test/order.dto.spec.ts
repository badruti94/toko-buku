import {
  BoughtBookResponseDto,
  CreateOrderDto,
  CreateOrderResponseDto,
  OrderDetailResponseDto,
  OrderPaginationResponseDto,
  StatusResponseDto,
} from '../order.dto';

describe('Order DTO', () => {
  describe('CreateOrderDto', () => {
    it('should create CreateOrderDto object correctly', () => {
      // Arrange
      const payload: object = {
        book_id: '50bad21d-2fae-43e5-a95e-2eeca8d8d21f',
      };

      // Action
      const createOrderDto = new CreateOrderDto();
      Object.assign(createOrderDto, payload);

      // Assert
      expect(createOrderDto.book_id).toEqual(
        '50bad21d-2fae-43e5-a95e-2eeca8d8d21f',
      );
    });
  });

  describe('CreateOrderResponseDto', () => {
    it('should create CreateOrderResponseDto object correctly', () => {
      // Arrange
      const payload: CreateOrderResponseDto = {
        message: 'Order berhasil dibuat',
        data: { orderId: '9ab659f3-12c0-41b0-bdfb-863102907d76' },
      };

      // Action
      const createOrderResponseDto = new CreateOrderResponseDto();
      Object.assign(createOrderResponseDto, payload);

      // Assert
      expect(createOrderResponseDto.message).toEqual(payload.message);
      expect(createOrderResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('StatusResponseDto', () => {
    it('should create StatusResponseDto object correctly', () => {
      // Arrange
      const payload: StatusResponseDto = {
        message: 'Status berhasil didapatkan',
        data: { paymentStatus: 'completed' },
      };

      // Action
      const statusResponseDto = new StatusResponseDto();
      Object.assign(statusResponseDto, payload);

      // Assert
      expect(statusResponseDto.message).toEqual(payload.message);
      expect(statusResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('OrderPaginationResponseDto', () => {
    it('should create OrderPaginationResponseDto object correctly', () => {
      // Arrange
      const payload: OrderPaginationResponseDto = {
        message: 'Daftar order berhasil didapatkan',
        data: {
          items: [
            {
              id: '9ab659f3-12c0-41b0-bdfb-863102907d76',
              title: 'Frankenstein',
              total_payment: 100000,
              payment_status: 'completed',
              created_at: '2026-09-04 10:18:05.722+07',
            },
          ],
          meta: { page: 1, limit: 10, totalItems: 10, totalPages: 1 },
        },
      };

      // Action
      const orderPaginationResponseDto = new OrderPaginationResponseDto();
      Object.assign(orderPaginationResponseDto, payload);

      // Assert
      expect(orderPaginationResponseDto.message).toEqual(payload.message);
      expect(orderPaginationResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('OrderDetailResponseDto', () => {
    it('should create OrderDetailResponseDto object correctly', () => {
      // Arrange
      const payload: OrderDetailResponseDto = {
        message: 'Mengambil detail pesanan berdasarkan ID',
        data: {
          id: 'a4ac5372-1bbd-4535-881d-25d894914159',
          book_id: 'c40ddaf3-d06a-4cc1-b7ea-8409fac9ba4e',
          title: 'Frankenstein',
          price: 90000,
          total_payment: 100000,
          payment_number: 'THIS.IS.JUST.AN.EXAMPLE.FOR.SANDBOX',
          expired_at: '2026-09-04 10:18:05.722+07',
          payment_status: 'completed',
        },
      };

      // Action
      const orderDetailResponseDto = new OrderDetailResponseDto();
      Object.assign(orderDetailResponseDto, payload);

      // Assert
      expect(orderDetailResponseDto.message).toEqual(payload.message);
      expect(orderDetailResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('BoughtBookResponseDto', () => {
    it('should create BoughtBookResponseDto object correctly', () => {
      // Arrange
      const payload: BoughtBookResponseDto = {
        message: 'Data berhasil didapatkan',
        data: {
          items: [
            {
              id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
              title: 'Frankenstein',
              price: 100,
              cover_url: 'https://img.gg/frankenstein',
              author: 'Mary Wollstonecraft Shelley',
              category: 'Technology',
            },
          ],
          meta: { page: 1, limit: 10, totalItems: 10, totalPages: 1 },
        },
      };

      // Action
      const boughtBookResponseDto = new BoughtBookResponseDto();
      Object.assign(boughtBookResponseDto, payload);

      // Assert
      expect(boughtBookResponseDto.message).toEqual(payload.message);
      expect(boughtBookResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('DTO as data container (no validation)', () => {
    it('should only declare book_id on create order request', () => {
      // Action
      const create = new CreateOrderDto();

      // Assert
      expect(Object.keys(create)).toStrictEqual(['book_id']);
      expect(create.book_id).toBeUndefined();
    });

    it('should keep empty book_id because uuid rule lives in zod', () => {
      // Arrange
      const create = new CreateOrderDto();

      // Action
      create.book_id = '';

      // Assert
      expect(create.book_id).toEqual('');
    });

    it('should carry pending status and not completed one', () => {
      // Arrange
      const status = new StatusResponseDto();

      // Action
      status.message = 'Status berhasil didapatkan';
      status.data = { paymentStatus: 'pending' };

      // Assert
      expect(status.data.paymentStatus).toEqual('pending');
      expect(status.data.paymentStatus).not.toEqual('completed');
    });

    it('should carry empty order list and empty bought book list', () => {
      // Arrange
      const orders = new OrderPaginationResponseDto();
      const bought = new BoughtBookResponseDto();

      // Action
      orders.message = 'Daftar order berhasil didapatkan';
      orders.data = {
        meta: { page: 1, limit: 10, totalPages: 0, totalItems: 0 },
        items: [],
      };
      bought.message = 'Data berhasil didapatkan';
      bought.data = {
        meta: { page: 1, limit: 10, totalPages: 0, totalItems: 0 },
        items: [],
      };

      // Assert
      expect(orders.data.items).toHaveLength(0);
      expect(bought.data.items).toHaveLength(0);
    });

    it('should not have detail data before it is assigned', () => {
      // Arrange
      const detail = new OrderDetailResponseDto();

      // Action
      detail.message = 'Mengambil detail pesanan berdasarkan ID';

      // Assert
      expect(detail.data).toBeUndefined();
      expect(detail.message).toEqual('Mengambil detail pesanan berdasarkan ID');
    });
  });
});
