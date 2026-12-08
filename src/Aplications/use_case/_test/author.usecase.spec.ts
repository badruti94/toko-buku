import { Test, TestingModule } from '@nestjs/testing';
import { AuthorUseCase } from '../author.usecase';
import { AbstractAuthorRepository } from 'src/Domains/repositories/author.repository';
import {
  CreateAuthorDto,
  UpdateAuthorDto,
} from 'src/Aplications/dto/author.dto';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { Author } from 'src/Domains/entities/author.entity';
import { PaginationQueryParams } from 'src/Commons/dtos/query-params.dto';
import { ConflictException, NotFoundException } from '@nestjs/common';

describe('AuthorUseCase', () => {
  const mockAuthorRepository = {
    create: jest.fn(),
    get: jest.fn(),
    getAll: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  let usecase: AuthorUseCase;
  let authorRepository: typeof mockAuthorRepository;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthorUseCase,
        {
          provide: AbstractAuthorRepository,
          useValue: mockAuthorRepository,
        },
      ],
    }).compile();

    usecase = module.get<AuthorUseCase>(AuthorUseCase);
    authorRepository = module.get(AbstractAuthorRepository);
  });

  describe('createAuthor', () => {
    it('should create author', async () => {
      // Arrange
      const payload = {
        name: 'Tere Liey',
      };
      const author = new CreateAuthorDto();
      Object.assign(author, payload);

      authorRepository.create.mockResolvedValue(author);

      // Action
      const result = await usecase.createAuthor(author);

      // Assert
      expect(result).toStrictEqual(author);
    });
  });

  describe('getAllAuthors', () => {
    it('should get all authors', async () => {
      // Arrange
      const payload: PaginationQueryParams = {
        page: 1,
        limit: 10,
      };

      const authors: PaginationResult<Author> = {
        meta: {
          page: 1,
          limit: 10,
          totalPages: 2,
          totalItems: 10,
        },
        items: [
          {
            id: 'author-123',
            name: 'Tere Liey',
          },
        ],
      };
      authorRepository.get.mockResolvedValue(authors);

      // Action
      const result = await usecase.getAllAuthors(payload);

      // Assert
      expect(result).toStrictEqual(authors);
    });
  });

  describe('getAllAuthorsNoPagination', () => {
    it('should get all authors', async () => {
      // Arrange
      const authors: Author[] = [
        {
          id: 'author-123',
          name: 'Tere Liey',
        },
      ];
      authorRepository.getAll.mockResolvedValue(authors);

      // Action
      const result = await usecase.getAllAuthorsNoPagination();

      // Assert
      expect(result).toStrictEqual(authors);
    });
  });

  describe('updateAuthor', () => {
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
      authorRepository.update.mockResolvedValue(author);

      // Action
      const result = await usecase.updateAuthor(id, authorDto);

      // Assert
      expect(result).toStrictEqual(author);
    });
  });

  describe('createAuthor (failed)', () => {
    it('should propagate error when repository rejects', async () => {
      // Arrange
      const authorDto: CreateAuthorDto = {
        name: 'Tere Liey',
      };
      authorRepository.create.mockRejectedValue(
        new ConflictException('author sudah ada'),
      );

      // Action & Assert
      await expect(usecase.createAuthor(authorDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('getAllAuthors (empty result)', () => {
    it('should return empty pagination when there is no author', async () => {
      // Arrange
      const query: PaginationQueryParams = {
        page: 1,
        limit: 10,
      };
      const empty: PaginationResult<Author> = {
        meta: { page: 1, limit: 10, totalPages: 0, totalItems: 0 },
        items: [],
      };
      authorRepository.get.mockResolvedValue(empty);

      // Action
      const result = await usecase.getAllAuthors(query);

      // Assert
      expect(result).toStrictEqual(empty);
      expect(result.items).toHaveLength(0);
    });
  });

  describe('getAllAuthorsNoPagination (empty result)', () => {
    it('should return empty list when there is no author', async () => {
      // Arrange
      authorRepository.getAll.mockResolvedValue([]);

      // Action
      const result = await usecase.getAllAuthorsNoPagination();

      // Assert
      expect(result).toStrictEqual([]);
    });
  });

  describe('updateAuthor (failed)', () => {
    it('should propagate not found from repository', async () => {
      // Arrange
      const authorDto: UpdateAuthorDto = {
        name: 'Tere Liey edit',
      };
      authorRepository.update.mockRejectedValue(
        new NotFoundException('author tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        usecase.updateAuthor('author-tidak-ada', authorDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteAuthor', () => {
    it('should delete author', async () => {
      // Arrange
      const author: Author = {
        id: 'author-123',
        name: 'Tere Liey',
      };
      authorRepository.delete.mockResolvedValue(author);

      // Action
      const result = await usecase.deleteAuthor('author-123');

      // Assert
      expect(authorRepository.delete).toHaveBeenCalledWith('author-123');
      expect(result).toStrictEqual(author);
    });

    it('should propagate not found when author does not exist', async () => {
      // Arrange
      authorRepository.delete.mockRejectedValue(
        new NotFoundException('author tidak ditemukan'),
      );

      // Action & Assert
      await expect(usecase.deleteAuthor('author-tidak-ada')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
