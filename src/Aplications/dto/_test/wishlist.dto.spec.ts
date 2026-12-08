import {
  CreateWishlistDto,
  IsWishtlistResponseDto,
  WishlistResponseDto,
  WishlistsResponseDto,
} from '../wishlist.dto';
import { Wishlist } from 'src/Domains/entities/wishlist.entity';

describe('Wishlist DTO', () => {
  describe('CreateWishlistDto', () => {
    it('should create CreateWishlistDto object correctly', () => {
      // Arrange
      const payload: object = {
        book_id: '50bad21d-2fae-43e5-a95e-2eeca8d8d21f',
      };

      // Action
      const createWishlistDto = new CreateWishlistDto();
      Object.assign(createWishlistDto, payload);

      // Assert
      expect(createWishlistDto.book_id).toEqual(
        '50bad21d-2fae-43e5-a95e-2eeca8d8d21f',
      );
    });
  });

  describe('WishlistResponseDto', () => {
    it('should create WishlistResponseDto object correctly', () => {
      // Arrange
      const payload: WishlistResponseDto = {
        message: 'Data berhasil didapatkan',
        data: {
          id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
          user_id: 'b07fcdfa-c586-4b81-ab27-c578d0309969',
          book_id: '50bad21d-2fae-43e5-a95e-2eeca8d8d21f',
        },
      };

      // Action
      const wishlistResponseDto = new WishlistResponseDto();
      Object.assign(wishlistResponseDto, payload);

      // Assert
      expect(wishlistResponseDto.message).toEqual(payload.message);
      expect(wishlistResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('WishlistsResponseDto', () => {
    it('should create WishlistsResponseDto object correctly', () => {
      // Arrange
      const payload: WishlistsResponseDto = {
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
      const wishlistsResponseDto = new WishlistsResponseDto();
      Object.assign(wishlistsResponseDto, payload);

      // Assert
      expect(wishlistsResponseDto.message).toEqual(payload.message);
      expect(wishlistsResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('IsWishtlistResponseDto', () => {
    it('should create IsWishtlistResponseDto object correctly', () => {
      // Arrange
      const payload: IsWishtlistResponseDto = {
        message: 'Data berhasil diperoleh',
        data: true,
      };

      // Action
      const isWishlistResponseDto = new IsWishtlistResponseDto();
      Object.assign(isWishlistResponseDto, payload);

      // Assert
      expect(isWishlistResponseDto.message).toEqual(payload.message);
      expect(isWishlistResponseDto.data).toEqual(true);
    });
  });

  describe('DTO as data container (no validation)', () => {
    it('should only declare book_id on create request', () => {
      // Action
      const create = new CreateWishlistDto();

      // Assert
      expect(Object.keys(create)).toStrictEqual(['book_id']);
      expect(create.book_id).toBeUndefined();
    });

    it('should keep empty book_id because uuid rule lives in zod', () => {
      // Arrange
      const create = new CreateWishlistDto();

      // Action
      create.book_id = '';

      // Assert
      expect(create.book_id).toEqual('');
    });

    it('should carry wishlist entity and false flag', () => {
      // Arrange
      const res = new WishlistResponseDto();
      const isWishlist = new IsWishtlistResponseDto();
      const wishlist = new Wishlist();
      wishlist.user_id = 'b07fcdfa-c586-4b81-ab27-c578d0309969';
      wishlist.book_id = '50bad21d-2fae-43e5-a95e-2eeca8d8d21f';

      // Action
      res.message = 'Data berhasil didapatkan';
      res.data = wishlist;
      isWishlist.message = 'Data berhasil diperoleh';
      isWishlist.data = false;

      // Assert
      expect(res.data).toBe(wishlist);
      expect(res.data.id).toBeUndefined();
      expect(isWishlist.data).toEqual(false);
    });

    it('should carry empty wishlist list', () => {
      // Arrange
      const res = new WishlistsResponseDto();

      // Action
      res.message = 'Data berhasil didapatkan';
      res.data = {
        meta: { page: 1, limit: 10, totalPages: 0, totalItems: 0 },
        items: [],
      };

      // Assert
      expect(res.data.items).toHaveLength(0);
    });
  });
});
