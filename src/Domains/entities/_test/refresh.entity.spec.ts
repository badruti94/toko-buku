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
});
