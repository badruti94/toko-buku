import {
  AuthorPaginationResponseDto,
  AuthorResponseDto,
  AuthorsResponseDto,
  CreateAuthorDto,
  UpdateAuthorDto,
} from '../author.dto';
import { HttpOkDto } from 'src/Aplications/dto';
import { Author } from 'src/Domains/entities/author.entity';

describe('Author DTO', () => {
  describe('CreateAuthorDto', () => {
    it('should create CreateAuthorDto object correctly', () => {
      // Arrange
      const payload: object = {
        name: 'Mary Wollstonecraft Shelley',
      };

      // Action
      const createAuthorDto = new CreateAuthorDto();
      Object.assign(createAuthorDto, payload);

      // Assert
      expect(createAuthorDto.name).toEqual('Mary Wollstonecraft Shelley');
    });
  });

  describe('UpdateAuthorDto', () => {
    it('should create UpdateAuthorDto object correctly', () => {
      // Arrange
      const payload: object = {
        name: 'Mary Wollstonecraft Shelley edited',
      };

      // Action
      const updateAuthorDto = new UpdateAuthorDto();
      Object.assign(updateAuthorDto, payload);

      // Assert
      expect(updateAuthorDto.name).toEqual(
        'Mary Wollstonecraft Shelley edited',
      );
    });
  });

  describe('AuthorResponseDto', () => {
    it('should create AuthorResponseDto object correctly', () => {
      // Arrange
      const payload: AuthorResponseDto = {
        message: 'Data berhasil diperoleh',
        data: {
          id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
          name: 'Mary Wollstonecraft Shelley',
        },
      };

      // Action
      const authorResponseDto = new AuthorResponseDto();
      Object.assign(authorResponseDto, payload);

      // Assert
      expect(authorResponseDto.message).toEqual(payload.message);
      expect(authorResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('AuthorsResponseDto', () => {
    it('should create AuthorsResponseDto object correctly', () => {
      // Arrange
      const payload: AuthorsResponseDto = {
        message: 'Data berhasil diperoleh',
        data: [
          {
            id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
            name: 'Mary Wollstonecraft Shelley',
          },
        ],
      };

      // Action
      const authorsResponseDto = new AuthorsResponseDto();
      Object.assign(authorsResponseDto, payload);

      // Assert
      expect(authorsResponseDto.message).toEqual(payload.message);
      expect(authorsResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('AuthorPaginationResponseDto', () => {
    it('should create AuthorPaginationResponseDto object correctly', () => {
      // Arrange
      const payload: AuthorPaginationResponseDto = {
        message: 'Daftar author berhasil didapatkan',
        data: {
          items: [
            {
              id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
              name: 'Mary Wollstonecraft Shelley',
            },
          ],
          meta: {
            page: 1,
            limit: 10,
            totalItems: 10,
            totalPages: 1,
          },
        },
      };

      // Action
      const authorPaginationResponseDto = new AuthorPaginationResponseDto();
      Object.assign(authorPaginationResponseDto, payload);

      // Assert
      expect(authorPaginationResponseDto.message).toEqual(payload.message);
      expect(authorPaginationResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('DTO as data container (no validation)', () => {
    it('should leave every declared field undefined on a fresh instance', () => {
      // Action
      const create = new CreateAuthorDto();
      const update = new UpdateAuthorDto();

      // Assert
      expect(Object.keys(create)).toStrictEqual(['name']);
      expect(create.name).toBeUndefined();
      expect(update.name).toBeUndefined();
    });

    it('should keep other fields undefined on partial update', () => {
      // Arrange
      const update = new UpdateAuthorDto();

      // Action
      update.name = 'Mary Wollstonecraft Shelley';

      // Assert
      expect(update.name).toEqual('Mary Wollstonecraft Shelley');
      expect(Object.keys(update)).toStrictEqual(['name']);
    });

    it('should accept empty name because length rule lives in zod', () => {
      // Arrange
      const create = new CreateAuthorDto();

      // Action
      create.name = '';

      // Assert
      expect(create.name).toEqual('');
    });

    it('should carry empty list on pagination response', () => {
      // Arrange
      const res = new AuthorPaginationResponseDto();

      // Action
      res.message = 'Daftar author berhasil didapatkan';
      res.data = {
        meta: { page: 1, limit: 10, totalPages: 0, totalItems: 0 },
        items: [],
      };

      // Assert
      expect(res.data.items).toHaveLength(0);
      expect(res.data.meta.totalItems).toEqual(0);
    });

    it('should wrap any payload shape in HttpOkDto', () => {
      // Arrange
      const ok: HttpOkDto<Author[]> = {
        message: 'Data berhasil diperoleh',
        data: [],
      };

      // Assert
      expect(ok.data).toHaveLength(0);
      expect(ok.message).toEqual('Data berhasil diperoleh');
    });
  });
});
