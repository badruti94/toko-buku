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
});
