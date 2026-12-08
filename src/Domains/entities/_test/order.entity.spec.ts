import { Order } from '../order.entity';

describe('Order', () => {
  it('should create Order object correctly', () => {
    // Arrange
    const payload: object = {
      id: 'order-1',
      total_payment: 10000,
      expired_at: '2026-09-04 10:18:05.722+07',
      payment_status: 'completed',
      user_id: 'user-1',
      book_id: 'book-1',
    };

    // Action
    const order = new Order();
    Object.assign(order, payload);

    // Assert
    expect(order.id).toEqual('order-1');
    expect(order.total_payment).toEqual(10000);
    expect(order.expired_at).toEqual('2026-09-04 10:18:05.722+07');
    expect(order.payment_status).toEqual('completed');
    expect(order.user_id).toEqual('user-1');
    expect(order.book_id).toEqual('book-1');
  });

  describe('entity as data container (no validation)', () => {
    it('should define every field as undefined on fresh instance', () => {
      // Action
      const order = new Order();

      // Assert
      expect(Object.keys(order)).toStrictEqual([
        'id',
        'total_payment',
        'payment_number',
        'expired_at',
        'payment_status',
        'user_id',
        'book_id',
      ]);
      expect(order.payment_status).toBeUndefined();
      expect(order.total_payment).toBeUndefined();
    });

    it('should leave payment fields empty before payment is created', () => {
      // Arrange
      const order = new Order();

      // Action
      order.user_id = 'b07fcdfa-c586-4b81-ab27-c578d0309969';
      order.book_id = '50bad21d-2fae-43e5-a95e-2eeca8d8d21f';

      // Assert
      expect(order.payment_number).toBeUndefined();
      expect(order.expired_at).toBeUndefined();
      expect(order.payment_status).toBeUndefined();
    });

    it('should accept negative total payment because rule lives in use case', () => {
      // Arrange
      const order = new Order();

      // Action
      order.total_payment = -100;

      // Assert
      expect(order.total_payment).toEqual(-100);
    });
  });
});
