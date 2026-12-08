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

  describe('entity as data container (no validation)', () => {
    it('should define every field as undefined on fresh instance', () => {
      // Action
      const wishlist = new Wishlist();

      // Assert
      expect(Object.keys(wishlist)).toStrictEqual(['id', 'user_id', 'book_id']);
      expect(wishlist.id).toBeUndefined();
      expect(wishlist.user_id).toBeUndefined();
      expect(wishlist.book_id).toBeUndefined();
    });

    it('should keep id undefined on the way use case builds it', () => {
      // Arrange
      const wishlist = new Wishlist();

      // Action
      wishlist.user_id = 'b07fcdfa-c586-4b81-ab27-c578d0309969';
      wishlist.book_id = '50bad21d-2fae-43e5-a95e-2eeca8d8d21f';

      // Assert
      expect(wishlist.user_id).toEqual('b07fcdfa-c586-4b81-ab27-c578d0309969');
      expect(wishlist.id).toBeUndefined();
    });
  });
});
