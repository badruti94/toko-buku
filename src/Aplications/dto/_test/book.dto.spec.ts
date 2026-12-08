import {
  BookDetailResponseDto,
  BookPaginationResponseDto,
  BookResponseDto,
  BookUrlResponseDto,
  CreateBookDto,
  IsBoughtResponseDto,
  UpdateBookDto,
} from '../book.dto';
import { Book } from 'src/Domains/entities/book.entitiy';

describe('Book DTO', () => {
  describe('CreateBookDto', () => {
    it('should create CreateBookDto object correctly', () => {
      // Arrange
      const payload: object = {
        title: 'Frankenstein',
        description: 'Frankenstein, Or, The Modern Prometheus',
        price: 120,
        page: 1,
        year: 2026,
        cover_url: 'https://img.gg/frankenstein',
        file_url: 'https://file.gg/frankenstein.epub',
        author_id: '95e83029-3732-4d8a-a944-698b76aac84a',
        category_id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
      };

      // Action
      const createBookDto = new CreateBookDto();
      Object.assign(createBookDto, payload);

      // Assert
      expect(createBookDto.title).toEqual('Frankenstein');
      expect(createBookDto.description).toEqual(
        'Frankenstein, Or, The Modern Prometheus',
      );
      expect(createBookDto.price).toEqual(120);
      expect(createBookDto.page).toEqual(1);
      expect(createBookDto.year).toEqual(2026);
      expect(createBookDto.cover_url).toEqual('https://img.gg/frankenstein');
      expect(createBookDto.file_url).toEqual(
        'https://file.gg/frankenstein.epub',
      );
      expect(createBookDto.author_id).toEqual(
        '95e83029-3732-4d8a-a944-698b76aac84a',
      );
      expect(createBookDto.category_id).toEqual(
        'e3d52a00-da5d-40c4-bb3c-557b594565f9',
      );
    });
  });

  describe('UpdateBookDto', () => {
    it('should create UpdateBookDto object correctly', () => {
      // Arrange
      const payload: object = {
        title: 'Frankenstein edited',
        price: 150,
      };

      // Action
      const updateBookDto = new UpdateBookDto();
      Object.assign(updateBookDto, payload);

      // Assert
      expect(updateBookDto.title).toEqual('Frankenstein edited');
      expect(updateBookDto.price).toEqual(150);
      expect(updateBookDto.description).toBeUndefined();
    });
  });

  describe('BookResponseDto', () => {
    it('should create BookResponseDto object correctly', () => {
      // Arrange
      const payload: BookResponseDto = {
        message: 'Data berhasil diperoleh',
        data: {
          id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
          title: 'Frankenstein',
          price: 120,
        } as Book,
      };

      // Action
      const bookResponseDto = new BookResponseDto();
      Object.assign(bookResponseDto, payload);

      // Assert
      expect(bookResponseDto.message).toEqual(payload.message);
      expect(bookResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('BookPaginationResponseDto', () => {
    it('should create BookPaginationResponseDto object correctly', () => {
      // Arrange
      const payload: BookPaginationResponseDto = {
        message: 'Data berhasil diperoleh',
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
      const bookPaginationResponseDto = new BookPaginationResponseDto();
      Object.assign(bookPaginationResponseDto, payload);

      // Assert
      expect(bookPaginationResponseDto.message).toEqual(payload.message);
      expect(bookPaginationResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('BookDetailResponseDto', () => {
    it('should create BookDetailResponseDto object correctly', () => {
      // Arrange
      const payload: BookDetailResponseDto = {
        message: 'Data berhasil diperoleh',
        data: {
          id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
          title: 'Frankenstein',
          description: 'Frankenstein, Or, The Modern Prometheus',
          price: 120,
          page: 1,
          year: 2026,
          cover_url: 'https://img.gg/frankenstein',
          file_url: 'https://file.gg/frankenstein.epub',
          author: 'Mary Wollstonecraft Shelley',
          category: 'Technology',
        },
      };

      // Action
      const bookDetailResponseDto = new BookDetailResponseDto();
      Object.assign(bookDetailResponseDto, payload);

      // Assert
      expect(bookDetailResponseDto.message).toEqual(payload.message);
      expect(bookDetailResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('IsBoughtResponseDto', () => {
    it('should create IsBoughtResponseDto object correctly', () => {
      // Arrange
      const payload: IsBoughtResponseDto = {
        message: 'Data berhasil diperoleh',
        data: true,
      };

      // Action
      const isBoughtResponseDto = new IsBoughtResponseDto();
      Object.assign(isBoughtResponseDto, payload);

      // Assert
      expect(isBoughtResponseDto.message).toEqual(payload.message);
      expect(isBoughtResponseDto.data).toEqual(true);
    });
  });

  describe('BookUrlResponseDto', () => {
    it('should create BookUrlResponseDto object correctly', () => {
      // Arrange
      const payload: BookUrlResponseDto = {
        message: 'Data berhasil diperoleh',
        data: 'https://file.gg/frankenstein.epub',
      };

      // Action
      const bookUrlResponseDto = new BookUrlResponseDto();
      Object.assign(bookUrlResponseDto, payload);

      // Assert
      expect(bookUrlResponseDto.message).toEqual(payload.message);
      expect(bookUrlResponseDto.data).toEqual(payload.data);
    });
  });

  describe('DTO as data container (no validation)', () => {
    it('should expose every declared field as undefined on fresh instance', () => {
      // Action
      const create = new CreateBookDto();

      // Assert
      expect(Object.keys(create)).toStrictEqual([
        'title',
        'description',
        'price',
        'page',
        'year',
        'cover_url',
        'file_url',
        'author_id',
        'category_id',
      ]);
      expect(create.title).toBeUndefined();
      expect(create.price).toBeUndefined();
    });

    it('should allow partial update with a single field', () => {
      // Arrange
      const update = new UpdateBookDto();

      // Action
      update.title = 'Frankenstein';

      // Assert
      expect(update.title).toEqual('Frankenstein');
      expect(update.price).toBeUndefined();
      expect(update.author_id).toBeUndefined();
    });

    it('should keep zero price, page and year because range rule lives in zod', () => {
      // Arrange
      const create = new CreateBookDto();

      // Action
      create.price = 0;
      create.page = 0;
      create.year = 0;

      // Assert
      expect(create.price).toEqual(0);
      expect(create.page).toEqual(0);
      expect(create.year).toEqual(0);
    });

    it('should carry empty book list and false bought flag', () => {
      // Arrange
      const pag = new BookPaginationResponseDto();
      const isBought = new IsBoughtResponseDto();

      // Action
      pag.message = 'Data berhasil diperoleh';
      pag.data = {
        meta: { page: 1, limit: 10, totalPages: 0, totalItems: 0 },
        items: [],
      };
      isBought.message = 'Data berhasil diperoleh';
      isBought.data = false;

      // Assert
      expect(pag.data.items).toHaveLength(0);
      expect(isBought.data).toEqual(false);
      expect(isBought.data).not.toBeUndefined();
    });

    it('should keep empty file url for book without file', () => {
      // Arrange
      const url = new BookUrlResponseDto();

      // Action
      url.message = 'Data berhasil diperoleh';
      url.data = '';

      // Assert
      expect(url.data).toEqual('');
    });
  });
});
