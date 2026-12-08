import { Test, TestingModule } from '@nestjs/testing';
import { SystemController } from '../system.controller';
import { Reflector } from '@nestjs/core';
import { Roles } from 'src/Commons/decorators/roles.decorator';
type Handler = (...args: never[]) => unknown;
const proto = SystemController.prototype as unknown as Record<string, Handler>;

describe('SystemController', () => {
  let controller: SystemController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SystemController],
    }).compile();

    controller = module.get<SystemController>(SystemController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('result health check', () => {
    it('should return ok status with valid iso timestamp', () => {
      // Action
      const result = controller.checkHealth();

      // Assert
      expect(result.status).toEqual('ok');
      expect(new Date(result.timestamp).toISOString()).toEqual(
        result.timestamp,
      );
      expect(typeof result.uptime).toEqual('number');
      expect(result.uptime).toBeGreaterThan(0);
    });

    it('should report uptime that never decreases between calls', () => {
      // Action
      const first = controller.checkHealth();
      const second = controller.checkHealth();

      // Assert
      expect(second.uptime).toBeGreaterThanOrEqual(first.uptime);
      expect(second.timestamp >= first.timestamp).toBe(true);
    });
  });

  describe('endpoint publik', () => {
    it('should stay open without guard, role and throttle', () => {
      // Arrange
      const reflector = new Reflector();

      // Assert
      expect(
        reflector.get<Handler[]>('__guards__', proto.checkHealth),
      ).toBeUndefined();
      expect(reflector.get(Roles, proto.checkHealth)).toBeUndefined();
      const metadataKey = Reflect.getMetadataKeys(proto.checkHealth).map(
        (key) => String(key),
      );
      expect(
        metadataKey.filter((key) => key.startsWith('THROTTLER:SKIP')),
      ).toHaveLength(3);
    });
  });
});
