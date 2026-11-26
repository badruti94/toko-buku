import { Wishlist } from '../wishlist.entity';

describe('Wishlist', () => {
  it('should create Wishlist object correctly', () => {
    // Arrange
    const payload: object = {
      id: 'wishlist-123',
      user_id: 'user-123',
      book_id: 'book-123',
    };

    // Action
    const wishlist = new Wishlist();
    Object.assign(wishlist, payload);

    // Assert
    expect(wishlist.id).toEqual('wishlist-123');
    expect(wishlist.user_id).toEqual('user-123');
    expect(wishlist.book_id).toEqual('book-123');
  });
});
