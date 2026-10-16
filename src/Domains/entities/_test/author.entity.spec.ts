import { Author } from '../author.entity';

describe('Author', () => {
  it('should create Author object correctly', () => {
    // Arrange
    const payload: object = {
      id: 'author_1',
      name: 'Budi Setiadi',
    };

    // Action
    const author = new Author();
    Object.assign(author, payload);

    // Assert
    expect(author.id).toEqual('author_1');
    expect(author.name).toEqual('Budi Setiadi');
  });
});
