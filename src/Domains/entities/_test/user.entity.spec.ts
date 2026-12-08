import { User } from '../user.entity';

describe('User', () => {
  it('should create User object correctly', () => {
    // Arrange
    const payload: object = {
      id: 1,
      name: 'Maudy Sukaiga',
      email: 'maudy@test.id',
      password: 'password1',
      role: 'user',
    };

    // Action
    const user = new User();
    Object.assign(user, payload);

    // Assert
    expect(user.id).toEqual(1);
    expect(user.name).toEqual('Maudy Sukaiga');
    expect(user.email).toEqual('maudy@test.id');
    expect(user.password).toEqual('password1');
    expect(user.role).toEqual('user');
  });

  describe('entity as data container (no validation)', () => {
    it('should define every field as undefined on fresh instance', () => {
      // Action
      const user = new User();

      // Assert
      expect(Object.keys(user)).toStrictEqual([
        'id',
        'name',
        'email',
        'password',
        'role',
      ]);
      expect(user.role).toBeUndefined();
      expect(user.password).toBeUndefined();
    });

    it('should not give default user role to freshly built entity', () => {
      // Arrange
      const user = new User();

      // Action
      user.name = 'Maudy Sukaiga';
      user.email = 'maudy@test.id';
      user.password = 'hash_password';

      // Assert
      expect(user.role).toBeUndefined();
    });

    it('should accept any role string because authorization is checked elsewhere', () => {
      // Arrange
      const user = new User();

      // Action
      user.role = 'admin';

      // Assert
      expect(user.role).toEqual('admin');
    });
  });
});
