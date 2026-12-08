import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { WishlistUseCase } from '../wishlist.usecase';
import { AbstractWishlistRepository } from 'src/Domains/repositories/wishlist.repository';
import { CreateWishlistDto } from 'src/Aplications/dto/wishlist.dto';
import { Wishlist } from 'src/Domains/entities/wishlist.entity';
import { BooksResult } from 'src/Commons/interface/book';
import { PaginationQueryParams } from 'src/Commons/dtos/query-params.dto';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { NotFoundException } from '@nestjs/common';

describe('WishlistUseCase', () => {
  const mockWishlistRepository = {
    create: jest.fn(),
    get: jest.fn(),
    getByBookId: jest.fn(),
    delete: jest.fn(),
    isWishlist: jest.fn(),
  };

  let usecase: WishlistUseCase;
  let wishlistRepository: typeof mockWishlistRepository;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WishlistUseCase,
        {
          provide: AbstractWishlistRepository,
          useValue: mockWishlistRepository,
        },
      ],
    }).compile();

    usecase = module.get<WishlistUseCase>(WishlistUseCase);
    wishlistRepository = module.get(AbstractWishlistRepository);
  });

  describe('createWishlist', () => {
    it('should create wishlist', async () => {
      // Arrange
      const userId = 'user-123';
      const wishlistDto: CreateWishlistDto = {
        book_id: 'book-123',
      };
      const savedWishlist = new Wishlist();
      Object.assign(savedWishlist, { id: 'wishlist-123' });
      Object.assign(savedWishlist, wishlistDto);
      savedWishlist.user_id = userId;

      const createdWishlist = new Wishlist();
      Object.assign(createdWishlist, wishlistDto);
      createdWishlist.user_id = userId;

      wishlistRepository.isWishlist.mockResolvedValue(false);
      wishlistRepository.create.mockResolvedValue(savedWishlist);

      // Action
      const result = await usecase.createWishlist(userId, wishlistDto);

      // Assert
      expect(wishlistRepository.isWishlist).toHaveBeenCalledWith(
        userId,
        wishlistDto.book_id,
      );
      expect(wishlistRepository.create).toHaveBeenCalledWith(createdWishlist);
      expect(result).toStrictEqual(savedWishlist);
    });

    it('should throw conflict exception when book already in wishlist', async () => {
      // Arrange
      const userId = 'user-123';
      const wishlistDto: CreateWishlistDto = {
        book_id: 'book-123',
      };
      wishlistRepository.isWishlist.mockResolvedValue(true);

      // Action & Assert
      await expect(usecase.createWishlist(userId, wishlistDto)).rejects.toThrow(
        ConflictException,
      );
      expect(wishlistRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('getAllWishlist', () => {
    it('should get all wishlists of the user', async () => {
      // Arrange
      const userId = 'user-123';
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
      wishlistRepository.get.mockResolvedValue(wishlists);

      // Action
      const result = await usecase.getAllWishlist(userId, query);

      // Assert
      expect(wishlistRepository.get).toHaveBeenCalledWith(userId, query);
      expect(result).toStrictEqual(wishlists);
    });
  });

  describe('delete', () => {
    it('should delete wishlist', async () => {
      // Arrange
      const userId = 'user-123';
      const bookId = 'book-123';
      const wishlist = new Wishlist();
      Object.assign(wishlist, {
        id: 'wishlist-123',
        user_id: userId,
        book_id: bookId,
      });
      wishlistRepository.delete.mockResolvedValue(wishlist);

      // Action
      const result = await usecase.delete(userId, bookId);

      // Assert
      expect(wishlistRepository.delete).toHaveBeenCalledWith(userId, bookId);
      expect(result).toStrictEqual(wishlist);
    });
  });

  describe('isWishlist', () => {
    it('should tell whether book is in wishlist', async () => {
      // Arrange
      const userId = 'user-123';
      const bookId = 'book-123';
      wishlistRepository.isWishlist.mockResolvedValue(true);

      // Action
      const result = await usecase.isWishlist(userId, bookId);

      // Assert
      expect(wishlistRepository.isWishlist).toHaveBeenCalledWith(
        userId,
        bookId,
      );
      expect(result).toEqual(true);
    });
  });

  describe('createWishlist (failed)', () => {
    it('should propagate error when repository rejects', async () => {
      // Arrange
      const wishlistDto: CreateWishlistDto = {
        book_id: 'book-tidak-ada',
      };
      wishlistRepository.isWishlist.mockResolvedValue(false);
      wishlistRepository.create.mockRejectedValue(
        new Error('foreign key tidak valid'),
      );

      // Action & Assert
      await expect(
        usecase.createWishlist('user-123', wishlistDto),
      ).rejects.toThrow('foreign key tidak valid');
    });
  });

  describe('getAllWishlist (empty result)', () => {
    it('should return empty pagination when wishlist is empty', async () => {
      // Arrange
      const query: PaginationQueryParams = {
        page: 1,
        limit: 10,
      };
      const empty: PaginationResult<BooksResult> = {
        meta: { page: 1, limit: 10, totalPages: 0, totalItems: 0 },
        items: [],
      };
      wishlistRepository.get.mockResolvedValue(empty);

      // Action
      const result = await usecase.getAllWishlist('user-123', query);

      // Assert
      expect(result).toStrictEqual(empty);
      expect(result.items).toHaveLength(0);
    });
  });

  describe('delete (failed)', () => {
    it('should propagate not found when wishlist does not exist', async () => {
      // Arrange
      wishlistRepository.delete.mockRejectedValue(
        new NotFoundException('wishlist tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        usecase.delete('user-123', 'book-tidak-ada'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('isWishlist (belum ada)', () => {
    it('should return false when book is not in wishlist', async () => {
      // Arrange
      wishlistRepository.isWishlist.mockResolvedValue(false);

      // Action
      const result = await usecase.isWishlist('user-123', 'book-123');

      // Assert
      expect(result).toEqual(false);
    });
  });
});
