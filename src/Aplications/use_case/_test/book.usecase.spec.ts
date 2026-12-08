import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException } from '@nestjs/common';
import { BookUseCase } from '../book.usecase';
import { AbstractBookRepository } from 'src/Domains/repositories/book.repository';
import { AbstractOrderRepository } from 'src/Domains/repositories/order.repository';
import { CreateBookDto, UpdateBookDto } from 'src/Aplications/dto/book.dto';
import { Book } from 'src/Domains/entities/book.entitiy';
import { BookQueryParams } from 'src/Commons/dtos/query-params.dto';
import { BookResult, BooksResult } from 'src/Commons/interface/book';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { NotFoundException } from '@nestjs/common';

describe('BookUseCase', () => {
  const mockBookRepository = {
    create: jest.fn(),
    get: jest.fn(),
    getById: jest.fn(),
    getDetailById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };
  const mockOrderRepository = {
    isBought: jest.fn(),
  };

  let usecase: BookUseCase;
  let bookRepository: typeof mockBookRepository;
  let orderRepository: typeof mockOrderRepository;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookUseCase,
        {
          provide: AbstractBookRepository,
          useValue: mockBookRepository,
        },
        {
          provide: AbstractOrderRepository,
          useValue: mockOrderRepository,
        },
      ],
    }).compile();

    usecase = module.get<BookUseCase>(BookUseCase);
    bookRepository = module.get(AbstractBookRepository);
    orderRepository = module.get(AbstractOrderRepository);
  });

  describe('createBook', () => {
    it('should create book', async () => {
      // Arrange
      const bookDto: CreateBookDto = {
        title: 'Frankenstein',
        description: 'Frankenstein, Or, The Modern Prometheus',
        price: 120,
        page: 1,
        year: 2026,
        cover_url: 'https://img.gg/frankenstein',
        file_url: 'https://file.gg/frankenstein.epub',
        author_id: 'author-123',
        category_id: 'category-123',
      };
      const book = new Book();
      Object.assign(book, bookDto);
      bookRepository.create.mockResolvedValue(book);

      // Action
      const result = await usecase.createBook(bookDto);

      // Assert
      expect(bookRepository.create).toHaveBeenCalledWith(book);
      expect(result).toStrictEqual(book);
    });
  });

  describe('getAllBooks', () => {
    it('should get all books', async () => {
      // Arrange
      const query: BookQueryParams = {
        page: 1,
        limit: 10,
        sort: 'title:asc',
        search: 'frankenstein',
        searchField: 'title',
        minPrice: 100,
        maxPrice: 100000,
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
      bookRepository.get.mockResolvedValue(books);

      // Action
      const result = await usecase.getAllBooks(query);

      // Assert
      expect(bookRepository.get).toHaveBeenCalledWith(query);
      expect(result).toStrictEqual(books);
    });
  });

  describe('getBookById', () => {
    it('should get book by id', async () => {
      // Arrange
      const book = new Book();
      Object.assign(book, { id: 'book-123', title: 'Majalah Bobo' });
      bookRepository.getById.mockResolvedValue(book);

      // Action
      const result = await usecase.getBookById('book-123');

      // Assert
      expect(bookRepository.getById).toHaveBeenCalledWith('book-123');
      expect(result).toStrictEqual(book);
    });
  });

  describe('getBookDetail', () => {
    it('should get book detail', async () => {
      // Arrange
      const bookDetail: BookResult = {
        id: 'book-123',
        title: 'Majalah Bobo',
        description: 'Majalah Bobo Edisi VI',
        price: 10000,
        page: 21,
        year: 2006,
        cover_url: 'https://img.gg/majalahbobo',
        file_url: 'https://file.gg/majalahbobo.epub',
        author: 'Budi Setiadi',
        category: 'Technology',
      };
      bookRepository.getDetailById.mockResolvedValue(bookDetail);

      // Action
      const result = await usecase.getBookDetail('book-123');

      // Assert
      expect(bookRepository.getDetailById).toHaveBeenCalledWith('book-123');
      expect(result).toStrictEqual(bookDetail);
    });
  });

  describe('getBookUrl', () => {
    it('should return file url when book is already bought', async () => {
      // Arrange
      const book = new Book();
      Object.assign(book, {
        id: 'book-123',
        file_url: 'https://file.gg/majalahbobo.epub',
      });
      orderRepository.isBought.mockResolvedValue(true);
      bookRepository.getById.mockResolvedValue(book);

      // Action
      const result = await usecase.getBookUrl('user-123', 'book-123');

      // Assert
      expect(orderRepository.isBought).toHaveBeenCalledWith(
        'user-123',
        'book-123',
      );
      expect(result).toEqual('https://file.gg/majalahbobo.epub');
    });

    it('should throw forbidden exception when book is not bought', async () => {
      // Arrange
      orderRepository.isBought.mockResolvedValue(false);

      // Action & Assert
      await expect(usecase.getBookUrl('user-123', 'book-123')).rejects.toThrow(
        ForbiddenException,
      );
      expect(bookRepository.getById).not.toHaveBeenCalledWith('book-123');
    });
  });

  describe('updateBook', () => {
    it('should update book', async () => {
      // Arrange
      const bookDto: UpdateBookDto = {
        title: 'Majalah Bobo edisi VII',
      };
      const updatedBook = new Book();
      Object.assign(updatedBook, { id: 'book-123' });
      Object.assign(updatedBook, bookDto);
      bookRepository.update.mockResolvedValue(updatedBook);

      const bookSent = new Book();
      Object.assign(bookSent, bookDto);

      // Action
      const result = await usecase.updateBook('book-123', bookDto);

      // Assert
      expect(bookRepository.update).toHaveBeenCalledWith('book-123', bookSent);
      expect(result).toStrictEqual(updatedBook);
    });
  });

  describe('deleteBook', () => {
    it('should delete book', async () => {
      // Arrange
      const book = new Book();
      Object.assign(book, { id: 'book-123', title: 'Majalah Bobo' });
      bookRepository.delete.mockResolvedValue(book);

      // Action
      const result = await usecase.deleteBook('book-123');

      // Assert
      expect(bookRepository.delete).toHaveBeenCalledWith('book-123');
      expect(result).toStrictEqual(book);
    });
  });

  describe('isBought', () => {
    it('should tell whether book is bought by user', async () => {
      // Arrange
      orderRepository.isBought.mockResolvedValue(true);

      // Action
      const result = await usecase.isBought('user-123', 'book-123');

      // Assert
      expect(orderRepository.isBought).toHaveBeenCalledWith(
        'user-123',
        'book-123',
      );
      expect(result).toEqual(true);
    });
  });

  describe('createBook (failed)', () => {
    it('should propagate error when repository rejects', async () => {
      // Arrange
      const bookDto: CreateBookDto = {
        title: 'Frankenstein',
        description: 'Frankenstein, Or, The Modern Prometheus',
        price: 120,
        page: 1,
        year: 2026,
        cover_url: 'https://img.gg/frankenstein',
        file_url: 'https://file.gg/frankenstein.epub',
        author_id: 'author-tidak-ada',
        category_id: 'category-tidak-ada',
      };
      bookRepository.create.mockRejectedValue(
        new Error('foreign key tidak valid'),
      );

      // Action & Assert
      await expect(usecase.createBook(bookDto)).rejects.toThrow(
        'foreign key tidak valid',
      );
    });
  });

  describe('getAllBooks (empty result)', () => {
    it('should return empty pagination when there is no book', async () => {
      // Arrange
      const query: BookQueryParams = {
        page: 1,
        limit: 10,
        sort: '',
        search: 'buku-yang-tidak-ada',
        searchField: 'title',
        minPrice: 0,
        maxPrice: 0,
      };
      const empty: PaginationResult<BooksResult> = {
        meta: { page: 1, limit: 10, totalPages: 0, totalItems: 0 },
        items: [],
      };
      bookRepository.get.mockResolvedValue(empty);

      // Action
      const result = await usecase.getAllBooks(query);

      // Assert
      expect(result).toStrictEqual(empty);
      expect(result.items).toHaveLength(0);
    });
  });

  describe('getBookById (failed)', () => {
    it('should propagate not found from repository', async () => {
      // Arrange
      bookRepository.getById.mockRejectedValue(
        new NotFoundException('Buku tidak ditemukan'),
      );

      // Action & Assert
      await expect(usecase.getBookById('book-tidak-ada')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getBookDetail (failed)', () => {
    it('should propagate not found from repository', async () => {
      // Arrange
      bookRepository.getDetailById.mockRejectedValue(
        new NotFoundException('Buku tidak ditemukan'),
      );

      // Action & Assert
      await expect(usecase.getBookDetail('book-tidak-ada')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getBookUrl (failed)', () => {
    it('should propagate not found when bought book is gone', async () => {
      // Arrange
      orderRepository.isBought.mockResolvedValue(true);
      bookRepository.getById.mockRejectedValue(
        new NotFoundException('Buku tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        usecase.getBookUrl('user-123', 'book-tidak-ada'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateBook (failed)', () => {
    it('should propagate not found from repository', async () => {
      // Arrange
      const bookDto: UpdateBookDto = {
        title: 'Majalah Bobo edisi VII',
      };
      bookRepository.update.mockRejectedValue(
        new NotFoundException('Buku tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        usecase.updateBook('book-tidak-ada', bookDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteBook (failed)', () => {
    it('should propagate not found from repository', async () => {
      // Arrange
      bookRepository.delete.mockRejectedValue(
        new NotFoundException('Buku tidak ditemukan'),
      );

      // Action & Assert
      await expect(usecase.deleteBook('book-tidak-ada')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('isBought (belum dibeli)', () => {
    it('should return false when user has not bought the book', async () => {
      // Arrange
      orderRepository.isBought.mockResolvedValue(false);

      // Action
      const result = await usecase.isBought('user-123', 'book-123');

      // Assert
      expect(result).toEqual(false);
    });
  });
});
