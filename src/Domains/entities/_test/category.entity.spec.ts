import { Category } from '../category.entity';

describe('Category', () => {
  it('should create Category object correctly', () => {
    // Arrange
    const payload: object = {
      id: 'c_abc1',
      name: 'Technology',
    };

    // Action
    const category = new Category();
    Object.assign(category, payload);

    // Assert
    expect(category.id).toEqual('c_abc1');
    expect(category.name).toEqual('Technology');
  });

  describe('entity as data container (no validation)', () => {
    it('should define every field as undefined on fresh instance', () => {
      // Action
      const category = new Category();

      // Assert
      expect(Object.keys(category)).toStrictEqual(['id', 'name']);
      expect(category.id).toBeUndefined();
      expect(category.name).toBeUndefined();
    });

    it('should keep id undefined on the way use case builds it', () => {
      // Arrange
      const category = new Category();

      // Action
      category.name = 'Technology';

      // Assert
      expect(category.name).toEqual('Technology');
      expect(category.id).toBeUndefined();
    });
  });
});
