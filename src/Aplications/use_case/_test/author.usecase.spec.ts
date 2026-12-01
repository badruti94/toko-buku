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
});
