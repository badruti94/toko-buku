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
});
