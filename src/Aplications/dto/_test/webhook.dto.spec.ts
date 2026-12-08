import { WebhookPaymentDto } from '../webhook.dto';

describe('Webhook DTO', () => {
  describe('WebhookPaymentDto', () => {
    it('should create WebhookPaymentDto object correctly', () => {
      // Arrange
      const payload: object = {
        amount: 100000,
        order_id: '9ab659f3-12c0-41b0-bdfb-863102907d76',
        project: 'toko-buku',
        status: 'completed',
        payment_method: 'qris',
        completed_at: '2026-09-04 10:18:05.722+07',
      };

      // Action
      const webhookPaymentDto = new WebhookPaymentDto();
      Object.assign(webhookPaymentDto, payload);

      // Assert
      expect(webhookPaymentDto.amount).toEqual(100000);
      expect(webhookPaymentDto.order_id).toEqual(
        '9ab659f3-12c0-41b0-bdfb-863102907d76',
      );
      expect(webhookPaymentDto.project).toEqual('toko-buku');
      expect(webhookPaymentDto.status).toEqual('completed');
      expect(webhookPaymentDto.payment_method).toEqual('qris');
      expect(webhookPaymentDto.completed_at).toEqual(
        '2026-09-04 10:18:05.722+07',
      );
    });
  });

  describe('WebhookPaymentDto as data container (no validation)', () => {
    it('should leave every declared field undefined on fresh instance', () => {
      // Action
      const dto = new WebhookPaymentDto();

      // Assert
      expect(Object.keys(dto)).toStrictEqual([
        'amount',
        'order_id',
        'project',
        'status',
        'payment_method',
        'completed_at',
      ]);
      expect(dto.amount).toBeUndefined();
      expect(dto.status).toBeUndefined();
    });

    it('should keep any status value because use case decides the order status', () => {
      // Arrange
      const dto = new WebhookPaymentDto();

      // Action
      dto.order_id = '50bad21d-2fae-43e5-a95e-2eeca8d8d21f';
      dto.status = 'status-palsu';
      dto.amount = 0;

      // Assert
      expect(dto.status).toEqual('status-palsu');
      expect(dto.amount).toEqual(0);
    });

    it('should keep negative amount because range rule lives in zod', () => {
      // Arrange
      const dto = new WebhookPaymentDto();

      // Action
      dto.amount = -1000;

      // Assert
      expect(dto.amount).toEqual(-1000);
    });
  });
});
