import { HealthCheckResponseDto } from '../system.dto';

describe('System DTO', () => {
  describe('HealthCheckResponseDto', () => {
    it('should create HealthCheckResponseDto object correctly', () => {
      // Arrange
      const payload: object = {
        status: 'ok',
        timestampt: '2026-08-29T20:39:31.757Z',
        uptime: 29.008932554,
      };

      // Action
      const healthCheckResponseDto = new HealthCheckResponseDto();
      Object.assign(healthCheckResponseDto, payload);

      // Assert
      expect(healthCheckResponseDto.status).toEqual('ok');
      expect(healthCheckResponseDto.timestampt).toEqual(
        '2026-08-29T20:39:31.757Z',
      );
      expect(healthCheckResponseDto.uptime).toEqual(29.008932554);
    });
  });

  describe('HealthCheckResponseDto sebagai wadah data', () => {
    it('should leave every declared field undefined on fresh instance', () => {
      // Action
      const dto = new HealthCheckResponseDto();

      // Assert
      expect(Object.keys(dto)).toStrictEqual([
        'status',
        'timestampt',
        'uptime',
      ]);
      expect(dto.status).toBeUndefined();
      expect(dto.uptime).toBeUndefined();
    });

    it('should keep uptime zero as a number and not undefined', () => {
      // Arrange
      const dto = new HealthCheckResponseDto();

      // Action
      dto.status = 'ok';
      dto.uptime = 0;

      // Assert
      expect(dto.uptime).toEqual(0);
      expect(typeof dto.uptime).toEqual('number');
    });
  });
});
