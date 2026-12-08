import { Test, TestingModule } from '@nestjs/testing';
import { BookController } from '../book.controller';
import { BookUseCase } from 'src/Aplications/use_case/book.usecase';
import { CreateBookDto, UpdateBookDto } from 'src/Aplications/dto/book.dto';
import { HttpOkDto } from 'src/Aplications/dto';
import { BookQueryParams } from 'src/Commons/dtos/query-params.dto';
import type { RequestWithUser } from 'src/Commons/interface/auth';
import { BookResult, BooksResult } from 'src/Commons/interface/book';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { Book } from 'src/Domains/entities/book.entitiy';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import { IdParamsSchema } from 'src/Interfaces/validations';
import {
  createBookSchema,
  updateBookSchema,
} from 'src/Interfaces/validations/book.validation';
type Handler = (...args: never[]) => unknown;
const proto = BookController.prototype as unknown as Record<string, Handler>;

describe('BookController', () => {
  const mockBookUseCase = {
    createBook: jest.fn(),
    getAllBooks: jest.fn(),
    getBookById: jest.fn(),
    getBookDetail: jest.fn(),
    getBookUrl: jest.fn(),
    updateBook: jest.fn(),
    deleteBook: jest.fn(),
    isBought: jest.fn(),
  };

  let controller: BookController;
  let usecase: typeof mockBookUseCase;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookController],
      providers: [
        {
          provide: BookUseCase,
          useValue: mockBookUseCase,
        },
      ],
    }).compile();

    controller = module.get<BookController>(BookController);
    usecase = module.get(BookUseCase);
  });

  const requestWithUser = {
    user: { id: 'user-123', role: 'user' },
  } as unknown as RequestWithUser;

  describe('POST /books', () => {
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
      const book: Book = {
        id: 'book-123',
        ...bookDto,
      };
      const httpResponseOk: HttpOkDto<Book> = {
        message: 'Buku berhasil ditambah',
        data: book,
      };
      usecase.createBook.mockResolvedValue(book);

      // Action
      const result = await controller.createBook(bookDto);

      // Assert
      expect(usecase.createBook).toHaveBeenCalledWith(bookDto);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('GET /books', () => {
    it('should return list of books', async () => {
      // Arrange
      const query: BookQueryParams = {
        page: 1,
        limit: 10,
        sort: 'title:asc',
        search: '',
        searchField: 'title',
        minPrice: 0,
        maxPrice: 0,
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
      const httpResponseOk: HttpOkDto<PaginationResult<BooksResult>> = {
        message: 'Daftar buku berhasil didapatkan',
        data: books,
      };
      usecase.getAllBooks.mockResolvedValue(books);

      // Action
      const result = await controller.getAllBooks(query);

      // Assert
      expect(usecase.getAllBooks).toHaveBeenCalledWith(query);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('GET /books/:id', () => {
    it('should return book detail', async () => {
      // Arrange
      const id = 'book-123';
      const bookDetail: BookResult = {
        id,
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
      const httpResponseOk: HttpOkDto<BookResult> = {
        message: 'Berhasil mendapatkan detail buku',
        data: bookDetail,
      };
      usecase.getBookDetail.mockResolvedValue(bookDetail);

      // Action
      const result = await controller.getBookDetail(id);

      // Assert
      expect(usecase.getBookDetail).toHaveBeenCalledWith(id);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('GET /books/:id/file-url', () => {
    it('should return book file url for its buyer', async () => {
      // Arrange
      const id = 'book-123';
      const fileUrl = 'https://file.gg/majalahbobo.epub';
      const httpResponseOk: HttpOkDto<string> = {
        message: 'Berhasil mendapatkan link url file buku',
        data: fileUrl,
      };
      usecase.getBookUrl.mockResolvedValue(fileUrl);

      // Action
      const result = await controller.getFileUrl(id, requestWithUser);

      // Assert
      expect(usecase.getBookUrl).toHaveBeenCalledWith('user-123', id);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('PUT /books/:id', () => {
    it('should update book', async () => {
      // Arrange
      const id = 'book-123';
      const bookDto: UpdateBookDto = {
        title: 'Majalah Bobo edisi VII',
      };
      const book: Book = {
        id,
        title: 'Majalah Bobo edisi VII',
      } as Book;
      const httpResponseOk: HttpOkDto<Book | null> = {
        message: 'Buku berhasil diupdate',
        data: book,
      };
      usecase.updateBook.mockResolvedValue(book);

      // Action
      const result = await controller.updateBook(id, bookDto);

      // Assert
      expect(usecase.updateBook).toHaveBeenCalledWith(id, bookDto);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('DELETE /books/:id', () => {
    it('should delete book', async () => {
      // Arrange
      const id = 'book-123';
      const book: Book = {
        id,
        title: 'Majalah Bobo',
      } as Book;
      const httpResponseOk: HttpOkDto<Book | null> = {
        message: 'Buku berhasil dihapus',
        data: book,
      };
      usecase.deleteBook.mockResolvedValue(book);

      // Action
      const result = await controller.deleteBook(id);

      // Assert
      expect(usecase.deleteBook).toHaveBeenCalledWith(id);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('GET /books/:id/is-bought', () => {
    it('should tell whether book is bought by user', async () => {
      // Arrange
      const id = 'book-123';
      const httpResponseOk: HttpOkDto<boolean> = {
        message: 'Data berhasil didapatkan',
        data: true,
      };
      usecase.isBought.mockResolvedValue(true);

      // Action
      const result = await controller.isBought(id, requestWithUser);

      // Assert
      expect(usecase.isBought).toHaveBeenCalledWith('user-123', id);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('GET /books/:id/edit', () => {
    it('should return book for editing', async () => {
      // Arrange
      const id = 'book-123';
      const book: Book = {
        id,
        title: 'Majalah Bobo',
      } as Book;
      const httpResponseOk: HttpOkDto<Book | null> = {
        message: 'Berhasil mendapatkan buku',
        data: book,
      };
      usecase.getBookById.mockResolvedValue(book);

      // Action
      const result = await controller.getForEdit(id);

      // Assert
      expect(usecase.getBookById).toHaveBeenCalledWith(id);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  const reflector = new Reflector();
  const guardList = (handler: Handler): string[] =>
    (reflector.get<Handler[]>('__guards__', handler) ?? []).map(
      (guard) => guard.name,
    );

  describe('endpoint authorization', () => {
    it('should only allow admin to create, update and delete book', () => {
      // Assert
      expect(reflector.get(Roles, proto.createBook)).toEqual(['admin']);
      expect(reflector.get(Roles, proto.updateBook)).toEqual(['admin']);
      expect(reflector.get(Roles, proto.deleteBook)).toEqual(['admin']);
      expect(reflector.get(Roles, proto.getForEdit)).toEqual(['admin']);
    });

    it('should only allow user role to read book file and bought status', () => {
      // Assert
      expect(reflector.get(Roles, proto.getFileUrl)).toEqual(['user']);
      expect(reflector.get(Roles, proto.isBought)).toEqual(['user']);
      expect(guardList(proto.getFileUrl)).toStrictEqual([
        'JwtAuthGuard',
        'RolesGuard',
      ]);
    });

    it('should keep public book listing and detail open', () => {
      // Assert
      expect(reflector.get(Roles, proto.getAllBooks)).toBeUndefined();
      expect(guardList(proto.getBookDetail)).toStrictEqual([]);
    });
  });

  describe('reject invalid input', () => {
    it('should declare zod validation pipe on create endpoint', () => {
      // Arrange
      const pipes =
        reflector.get<PipeTransform[]>('__pipes__', proto.createBook) ?? [];

      // Assert
      expect(pipes[0]).toBeInstanceOf(ZodValidationPipe);
    });

    it('should reject empty body and body without title', () => {
      // Arrange
      const pipe = new ZodValidationPipe(createBookSchema);

      // Action & Assert
      expect(() => {
        pipe.transform({});
      }).toThrow(BadRequestException);
    });

    it('should allow partial update but still reject invalid price and title', () => {
      // Arrange
      const pipe = new ZodValidationPipe(updateBookSchema);

      // Action & Assert
      expect(pipe.transform({})).toStrictEqual({});
      expect(() => {
        pipe.transform({ price: 'gratis' });
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({ price: -1 });
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({ title: 'ab' });
      }).toThrow(BadRequestException);
    });

    it('should reject id that is not uuid', () => {
      // Arrange
      const pipe = new ZodValidationPipe(IdParamsSchema);

      // Action & Assert
      expect(() => {
        pipe.transform('123');
      }).toThrow(BadRequestException);
    });
  });

  describe('failure path (use case error propagated)', () => {
    it('should propagate error when book cannot be created', async () => {
      // Arrange
      usecase.createBook.mockRejectedValue(
        new ConflictException('author atau kategori tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        controller.createBook({
          title: 'Frankenstein',
          description: 'novel',
          price: 120,
          page: 1,
          year: 2026,
          cover_url: 'https://img.gg/frankenstein',
          file_url: 'https://file.gg/frankenstein.epub',
          author_id: 'author-123',
          category_id: 'category-123',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should propagate error when list of books cannot be read', async () => {
      // Arrange
      usecase.getAllBooks.mockRejectedValue(new Error('DB putus'));

      // Action & Assert
      await expect(
        controller.getAllBooks({
          page: 1,
          limit: 10,
          sort: '',
          search: '',
          searchField: 'title',
          minPrice: 0,
          maxPrice: 0,
        }),
      ).rejects.toThrow('DB putus');
    });

    it('should propagate not found when book detail does not exist', async () => {
      // Arrange
      usecase.getBookDetail.mockRejectedValue(
        new NotFoundException('Buku tidak ditemukan'),
      );

      // Action & Assert
      await expect(controller.getBookDetail('book-tidak-ada')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should propagate forbidden when book is not bought yet', async () => {
      // Arrange
      usecase.getBookUrl.mockRejectedValue(
        new ForbiddenException('Buku belum dibeli'),
      );

      // Action & Assert
      await expect(
        controller.getFileUrl('book-123', requestWithUser),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should propagate not found on update and delete', async () => {
      // Arrange
      usecase.updateBook.mockRejectedValue(
        new NotFoundException('Buku tidak ditemukan'),
      );
      usecase.deleteBook.mockRejectedValue(
        new NotFoundException('Buku tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        controller.updateBook('book-tidak-ada', { title: 'Majalah Bobo' }),
      ).rejects.toThrow(NotFoundException);
      await expect(controller.deleteBook('book-tidak-ada')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should propagate error when book bought status cannot be read', async () => {
      // Arrange
      usecase.isBought.mockRejectedValue(new Error('DB putus'));

      // Action & Assert
      await expect(
        controller.isBought('book-123', requestWithUser),
      ).rejects.toThrow('DB putus');
    });

    it('should propagate not found when book for edit does not exist', async () => {
      // Arrange
      usecase.getBookById.mockRejectedValue(
        new NotFoundException('Buku tidak ditemukan'),
      );

      // Action & Assert
      await expect(controller.getForEdit('book-tidak-ada')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
