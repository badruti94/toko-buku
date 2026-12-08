import { Book } from '../book.entitiy';

describe('Book', () => {
  it('should create Book Entity object correctly', () => {
    // Arrange
    const payload = {
      id: 'book-123',
      title: 'Majalah Bobo',
      description: 'Majalah Bobo Edisi VI',
      price: 10000,
      page: 21,
      year: 2006,
      cover_url: 'https://img.gg/majalahbobo',
      file_url: 'https://file.gg/majalahbobo.epub',
      author_id: 'author-123',
      category_id: 'category-123',
    };

    // Action
    const book = new Book();
    Object.assign(book, payload);

    // Assert
    expect(book.id).toEqual('book-123');
    expect(book.title).toEqual('Majalah Bobo');
    expect(book.description).toEqual('Majalah Bobo Edisi VI');
    expect(book.price).toEqual(10000);
    expect(book.page).toEqual(21);
    expect(book.year).toEqual(2006);
    expect(book.cover_url).toEqual('https://img.gg/majalahbobo');
    expect(book.file_url).toEqual('https://file.gg/majalahbobo.epub');
    expect(book.author_id).toEqual('author-123');
    expect(book.category_id).toEqual('category-123');
  });

  describe('entity as data container (no validation)', () => {
    it('should define every field as undefined on fresh instance', () => {
      // Action
      const book = new Book();

      // Assert
      expect(Object.keys(book)).toStrictEqual([
        'id',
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
      expect(book.id).toBeUndefined();
      expect(book.title).toBeUndefined();
    });

    it('should keep id undefined on the way use case builds it', () => {
      // Arrange
      const book = new Book();

      // Action
      book.title = 'Frankenstein';
      book.description = 'novel gothic';
      book.price = 120;
      book.page = 1;
      book.year = 1818;
      book.author_id = '95e83029-3732-4d8a-a944-698b76aac84a';
      book.category_id = 'e3d52a00-da5d-40c4-bb3c-557b594565f9';

      // Assert
      expect(book.title).toEqual('Frankenstein');
      // id diisi repository saat insert, jadi entity belum punya id.
      expect(book.id).toBeUndefined();
      expect(book.cover_url).toBeUndefined();
    });

    it('should accept negative price and zero year because rule lives in zod', () => {
      // Arrange
      const book = new Book();

      // Action
      book.price = -1;
      book.year = 0;

      // Assert
      expect(book.price).toEqual(-1);
      expect(book.year).toEqual(0);
    });
  });
});
