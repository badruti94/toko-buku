import { Test, TestingModule } from '@nestjs/testing';
import { WishlistController } from '../wishlist.controller';
import { WishlistUseCase } from 'src/Aplications/use_case/wishlist.usecase';
import { CreateWishlistDto } from 'src/Aplications/dto/wishlist.dto';
import { HttpOkDto } from 'src/Aplications/dto';
import { PaginationQueryParams } from 'src/Commons/dtos/query-params.dto';
import type { RequestWithUser } from 'src/Commons/interface/auth';
import { BooksResult } from 'src/Commons/interface/book';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { Wishlist } from 'src/Domains/entities/wishlist.entity';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import { IdParamsSchema } from 'src/Interfaces/validations';
import { createWishlistSchema } from 'src/Interfaces/validations/wishlist.validation';
type Handler = (...args: never[]) => unknown;
const proto = WishlistController.prototype as unknown as Record<
  string,
  Handler
>;

describe('WishlistController', () => {
  const mockWishlistUseCase = {
    createWishlist: jest.fn(),
    getAllWishlist: jest.fn(),
    delete: jest.fn(),
    isWishlist: jest.fn(),
  };

  let controller: WishlistController;
  let usecase: typeof mockWishlistUseCase;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [WishlistController],
      providers: [
        {
          provide: WishlistUseCase,
          useValue: mockWishlistUseCase,
        },
      ],
    }).compile();

    controller = module.get<WishlistController>(WishlistController);
    usecase = module.get(WishlistUseCase);
  });

  const requestWithUser = {
    user: { id: 'user-123', role: 'user' },
  } as unknown as RequestWithUser;

  describe('POST /wishlists', () => {
    it('should create wishlist', async () => {
      // Arrange
      const wishlistDto: CreateWishlistDto = {
        book_id: 'book-123',
      };
      const wishlist: Wishlist = {
        id: 'wishlist-123',
        user_id: 'user-123',
        book_id: 'book-123',
      };
      const httpResponseOk: HttpOkDto<Wishlist> = {
        message: 'Wishlist berhasil ditambahkan',
        data: wishlist,
      };
      usecase.createWishlist.mockResolvedValue(wishlist);

      // Action
      const result = await controller.createWishlist(
        wishlistDto,
        requestWithUser,
      );

      // Assert
      expect(usecase.createWishlist).toHaveBeenCalledWith(
        'user-123',
        wishlistDto,
      );
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('GET /wishlists', () => {
    it('should return list of wishlists', async () => {
      // Arrange
      const query: PaginationQueryParams = {
        page: 1,
        limit: 10,
      };
      const wishlists: PaginationResult<BooksResult> = {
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
        message: 'Daftar wishlist berhasil didapatkan',
        data: wishlists,
      };
      usecase.getAllWishlist.mockResolvedValue(wishlists);

      // Action
      const result = await controller.getWishlists(query, requestWithUser);

      // Assert
      expect(usecase.getAllWishlist).toHaveBeenCalledWith('user-123', query);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('DELETE /wishlists/:book_id', () => {
    it('should delete wishlist', async () => {
      // Arrange
      const bookId = 'book-123';
      const wishlist: Wishlist = {
        id: 'wishlist-123',
        user_id: 'user-123',
        book_id: bookId,
      };
      const httpResponseOk: HttpOkDto<Wishlist | null> = {
        message: 'Wishlist berhasil dihapus',
        data: wishlist,
      };
      usecase.delete.mockResolvedValue(wishlist);

      // Action
      const result = await controller.deleteWishlist(bookId, requestWithUser);

      // Assert
      expect(usecase.delete).toHaveBeenCalledWith('user-123', bookId);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('GET /wishlists/is-wishlist/:book_id', () => {
    it('should tell whether book is in wishlist', async () => {
      // Arrange
      const bookId = 'book-123';
      const httpResponseOk: HttpOkDto<boolean> = {
        message: 'Data berhasil didapatkan',
        data: true,
      };
      usecase.isWishlist.mockResolvedValue(true);

      // Action
      const result = await controller.isWishlist(bookId, requestWithUser);

      // Assert
      expect(usecase.isWishlist).toHaveBeenCalledWith('user-123', bookId);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  const reflector = new Reflector();

  describe('endpoint authorization', () => {
    it('should only allow user role and protect every wishlist endpoint', () => {
      // Assert
      expect(reflector.get(Roles, proto.createWishlist)).toEqual(['user']);
      expect(reflector.get(Roles, proto.getWishlists)).toEqual(['user']);
      expect(reflector.get(Roles, proto.deleteWishlist)).toEqual(['user']);
      expect(reflector.get(Roles, proto.isWishlist)).toEqual(['user']);
      expect(
        (reflector.get<Handler[]>('__guards__', proto.isWishlist) ?? []).map(
          (guard) => guard.name,
        ),
      ).toStrictEqual(['JwtAuthGuard', 'RolesGuard']);
    });
  });

  describe('reject invalid input', () => {
    it('should reject empty body and book_id that is not uuid', () => {
      // Arrange
      const pipe = new ZodValidationPipe(createWishlistSchema);

      // Action & Assert
      expect(() => {
        pipe.transform({});
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({ book_id: 'book-123' });
      }).toThrow(BadRequestException);
    });

    it('should reject book_id param that is not uuid', () => {
      // Arrange
      const pipe = new ZodValidationPipe(IdParamsSchema);

      // Action & Assert
      expect(() => {
        pipe.transform('book-123');
      }).toThrow(BadRequestException);
    });
  });

  describe('failure path (use case error propagated)', () => {
    it('should propagate conflict when book already in wishlist', async () => {
      // Arrange
      usecase.createWishlist.mockRejectedValue(
        new ConflictException('Buku sudah ada di wishlist'),
      );

      // Action & Assert
      await expect(
        controller.createWishlist(
          { book_id: '50bad21d-2fae-43e5-a95e-2eeca8d8d21f' },
          requestWithUser,
        ),
      ).rejects.toThrow(ConflictException);
    });

    it('should propagate error when wishlist cannot be read', async () => {
      // Arrange
      usecase.getAllWishlist.mockRejectedValue(new Error('DB putus'));

      // Action & Assert
      await expect(
        controller.getWishlists({ page: 1, limit: 10 }, requestWithUser),
      ).rejects.toThrow('DB putus');
    });

    it('should propagate not found when wishlist does not exist', async () => {
      // Arrange
      usecase.delete.mockRejectedValue(
        new NotFoundException('wishlist tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        controller.deleteWishlist('book-123', requestWithUser),
      ).rejects.toThrow(NotFoundException);
    });

    it('should propagate error when wishlist status cannot be read', async () => {
      // Arrange
      usecase.isWishlist.mockRejectedValue(new Error('DB putus'));

      // Action & Assert
      await expect(
        controller.isWishlist('book-123', requestWithUser),
      ).rejects.toThrow('DB putus');
    });
  });
});
