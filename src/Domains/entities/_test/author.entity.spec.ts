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

  describe('entity as data container (no validation)', () => {
    it('should define every field as undefined on fresh instance', () => {
      // Action
      const author = new Author();

      // Assert
      expect(Object.keys(author)).toStrictEqual(['id', 'name']);
      expect(author.id).toBeUndefined();
      expect(author.name).toBeUndefined();
    });

    it('should keep id undefined on the way use case builds it', () => {
      // Arrange
      const author = new Author();

      // Action
      author.name = 'Mary Wollstonecraft Shelley';

      // Assert
      expect(author.name).toEqual('Mary Wollstonecraft Shelley');
      expect(author.id).toBeUndefined();
    });

    it('should accept empty name because rule lives in zod', () => {
      // Arrange
      const author = new Author();

      // Action
      author.name = '';

      // Assert
      expect(author.name).toEqual('');
    });
  });
});
