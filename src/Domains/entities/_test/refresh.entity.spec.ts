import crypto from 'crypto';
import { Refresh } from '../refresh.entity';

describe('Refresh', () => {
  it('should create Refresh object correctly', () => {
    // Arrange
    const refreshToken: string = crypto.randomBytes(16).toString('hex');
    const payload: object = {
      refresh_token: refreshToken,
    };

    // Action
    const refresh = new Refresh();
    Object.assign(refresh, payload);

    // Assert
    expect(refresh.refresh_token).toEqual(refreshToken);
  });

  describe('entity as data container (no validation)', () => {
    it('should leave refresh token undefined on fresh instance', () => {
      // Action
      const refresh = new Refresh();

      // Assert
      expect(Object.keys(refresh)).toStrictEqual(['refresh_token']);
      expect(refresh.refresh_token).toBeUndefined();
    });

    it('should accept token that is not a jwt because validation is at jwt layer', () => {
      // Arrange
      const refresh = new Refresh();

      // Action
      refresh.refresh_token = 'bukan-token-jwt';

      // Assert
      expect(refresh.refresh_token).toEqual('bukan-token-jwt');
    });
  });
});
