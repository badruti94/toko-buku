import { Test, TestingModule } from '@nestjs/testing';
import { AuthorController } from '../author.controller';
import { AuthorUseCase } from 'src/Aplications/use_case/author.usecase';
import {
  CreateAuthorDto,
  UpdateAuthorDto,
} from 'src/Aplications/dto/author.dto';
import { HttpOkDto } from 'src/Aplications/dto';
import { PaginationQueryParams } from 'src/Commons/dtos/query-params.dto';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { Author } from 'src/Domains/entities/author.entity';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import { IdParamsSchema, paginationSchema } from 'src/Interfaces/validations';
import {
  createAuthorSchema,
  updateAuthorSchema,
} from 'src/Interfaces/validations/author.validation';
type Handler = (...args: never[]) => unknown;
const proto = AuthorController.prototype as unknown as Record<string, Handler>;

describe('AuthorController', () => {
  const mockAuthorUseCase = {
    createAuthor: jest.fn(),
    getAllAuthors: jest.fn(),
    getAllAuthorsNoPagination: jest.fn(),
    updateAuthor: jest.fn(),
    deleteAuthor: jest.fn(),
  };

  let controller: AuthorController;
  let usecase: typeof mockAuthorUseCase;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthorController],
      providers: [
        {
          provide: AuthorUseCase,
          useValue: mockAuthorUseCase,
        },
      ],
    }).compile();

    controller = module.get<AuthorController>(AuthorController);
    usecase = module.get(AuthorUseCase);
  });

  describe('POST /authors', () => {
    it('should create author', async () => {
      // Arrange
      const authorDto: CreateAuthorDto = {
        name: 'Tere Liey',
      };
      const author: Author = {
        id: 'author-123',
        name: 'Tere Liey',
      };
      const httpResponseOk: HttpOkDto<Author> = {
        message: 'Author berhasil ditambah',
        data: author,
      };
      usecase.createAuthor.mockResolvedValue(author);

      // Action
      const result = await controller.createAuthor(authorDto);

      // Assert
      expect(usecase.createAuthor).toHaveBeenCalledWith(authorDto);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('GET /authors', () => {
    it('should return list of authors', async () => {
      // Arrange
      const query: PaginationQueryParams = {
        page: 1,
        limit: 10,
      };
      const authors: PaginationResult<Author> = {
        meta: { page: 1, limit: 10, totalPages: 1, totalItems: 1 },
        items: [
          {
            id: 'author-123',
            name: 'Tere Liey',
          },
        ],
      };
      const httpResponseOk: HttpOkDto<PaginationResult<Author>> = {
        message: 'Daftar author berhasil didapatkan',
        data: authors,
      };
      usecase.getAllAuthors.mockResolvedValue(authors);

      // Action
      const result = await controller.getAllAuthors(query);

      // Assert
      expect(usecase.getAllAuthors).toHaveBeenCalledWith(query);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('GET /authors/get-all', () => {
    it('should return list of authors without pagination', async () => {
      // Arrange
      const authors: Author[] = [
        {
          id: 'author-123',
          name: 'Tere Liey',
        },
      ];
      const httpResponseOk: HttpOkDto<Author[]> = {
        message: 'Daftar author berhasil didapatkan',
        data: authors,
      };
      usecase.getAllAuthorsNoPagination.mockResolvedValue(authors);

      // Action
      const result = await controller.getAllAuthorsNoPagination();

      // Assert
      expect(usecase.getAllAuthorsNoPagination).toHaveBeenCalled();
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('PUT /authors/:id', () => {
    it('should update author', async () => {
      // Arrange
      const id = 'author-123';
      const authorDto: UpdateAuthorDto = {
        name: 'Tere Liey edit',
      };
      const author: Author = {
        id,
        name: 'Tere Liey edit',
      };
      const httpResponseOk: HttpOkDto<Author | null> = {
        message: 'Author berhasil diupdate',
        data: author,
      };
      usecase.updateAuthor.mockResolvedValue(author);

      // Action
      const result = await controller.updateAuthor(id, authorDto);

      // Assert
      expect(usecase.updateAuthor).toHaveBeenCalledWith(id, authorDto);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('DELETE /authors/:id', () => {
    it('should delete author', async () => {
      // Arrange
      const id = 'author-123';
      const author: Author = {
        id,
        name: 'Tere Liey',
      };
      const httpResponseOk: HttpOkDto<Author | null> = {
        message: 'Author berhasil dihapus',
        data: author,
      };
      usecase.deleteAuthor.mockResolvedValue(author);

      // Action
      const result = await controller.deleteAuthor(id);

      // Assert
      expect(usecase.deleteAuthor).toHaveBeenCalledWith(id);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  const reflector = new Reflector();
  const guardList = (handler: Handler): string[] =>
    (reflector.get<Handler[]>('__guards__', handler) ?? []).map(
      (guard) => guard.name,
    );

  describe('endpoint authorization', () => {
    it('should only allow admin to create, update and delete author', () => {
      // Assert
      expect(reflector.get(Roles, proto.createAuthor)).toEqual(['admin']);
      expect(reflector.get(Roles, proto.updateAuthor)).toEqual(['admin']);
      expect(reflector.get(Roles, proto.deleteAuthor)).toEqual(['admin']);
      expect(guardList(proto.deleteAuthor)).toStrictEqual([
        'JwtAuthGuard',
        'RolesGuard',
      ]);
    });

    it('should keep read endpoints open without role and without guard', () => {
      // Assert
      expect(reflector.get(Roles, proto.getAllAuthors)).toBeUndefined();
      expect(guardList(proto.getAllAuthors)).toStrictEqual([]);
    });
  });

  describe('reject invalid input', () => {
    it('should declare zod validation pipe on create endpoint', () => {
      // Arrange
      const pipes =
        reflector.get<PipeTransform[]>('__pipes__', proto.createAuthor) ?? [];

      // Assert
      expect(pipes).toHaveLength(1);
      expect(pipes[0]).toBeInstanceOf(ZodValidationPipe);
    });

    it('should reject empty body', () => {
      // Arrange
      const pipe = new ZodValidationPipe(createAuthorSchema);

      // Action & Assert
      expect(() => {
        pipe.transform({});
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({ name: 123 });
      }).toThrow(BadRequestException);
    });

    it('should allow partial update but still reject wrong type and short name', () => {
      // Arrange
      const pipe = new ZodValidationPipe(updateAuthorSchema);

      // Action & Assert
      expect(pipe.transform({})).toStrictEqual({});
      expect(() => {
        pipe.transform({ name: 123 });
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({ name: 'ab' });
      }).toThrow(BadRequestException);
    });

    it('should reject id that is not uuid', () => {
      // Arrange
      const pipe = new ZodValidationPipe(IdParamsSchema);

      // Action & Assert
      expect(() => {
        pipe.transform('bukan-uuid');
      }).toThrow(BadRequestException);
    });

    it('should reject pagination page below one', () => {
      // Arrange
      const pipe = new ZodValidationPipe(paginationSchema);

      // Action & Assert
      expect(() => {
        pipe.transform({ page: 0, limit: 10 });
      }).toThrow(BadRequestException);
    });
  });

  describe('failure path (use case error propagated)', () => {
    it('should propagate conflict when author already exists', async () => {
      // Arrange
      usecase.createAuthor.mockRejectedValue(
        new ConflictException('author sudah ada'),
      );

      // Action & Assert
      await expect(
        controller.createAuthor({ name: 'Tere Liey' }),
      ).rejects.toThrow(ConflictException);
    });

    it('should propagate error when list of authors cannot be read', async () => {
      // Arrange
      usecase.getAllAuthors.mockRejectedValue(new Error('DB putus'));

      // Action & Assert
      await expect(
        controller.getAllAuthors({ page: 1, limit: 10 }),
      ).rejects.toThrow('DB putus');
    });

    it('should propagate error when authors without pagination cannot be read', async () => {
      // Arrange
      usecase.getAllAuthorsNoPagination.mockRejectedValue(
        new Error('DB putus'),
      );

      // Action & Assert
      await expect(controller.getAllAuthorsNoPagination()).rejects.toThrow(
        'DB putus',
      );
    });

    it('should propagate not found on update', async () => {
      // Arrange
      usecase.updateAuthor.mockRejectedValue(
        new NotFoundException('author tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        controller.updateAuthor('author-tidak-ada', { name: 'Tere Liey' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should propagate not found on delete', async () => {
      // Arrange
      usecase.deleteAuthor.mockRejectedValue(
        new NotFoundException('author tidak ditemukan'),
      );

      // Action & Assert
      await expect(controller.deleteAuthor('author-tidak-ada')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
