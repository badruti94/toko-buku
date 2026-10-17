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
});
