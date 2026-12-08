import { z } from 'zod/v3';

const PAYMENT_STATUS_FIELDS = ['pending', 'completed'];

export const createOrderSchema = z.object({
  book_id: z.string().uuid(),
});

export const webhookPaymentSchema = z.object({
  order_id: z.string().uuid(),
  amount: z.number().nonnegative().optional(),
  project: z.string().optional(),
  status: z.string().optional(),
  payment_method: z.string().optional(),
  completed_at: z.string().optional(),
});

export const ordersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  payment_status: z.coerce
    .string()
    .optional()
    .refine(
      (v: string) => {
        if (!v) return true;
        return PAYMENT_STATUS_FIELDS.includes(v);
      },
      `invalid payment_status_fields. payment_status_fields must be ${PAYMENT_STATUS_FIELDS.join(', ')}`,
    ),
});
