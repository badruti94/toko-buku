export class Order {
  public readonly id: string;
  total_payment?: number | undefined;
  payment_number?: string | undefined;
  expired_at?: string | undefined;
  payment_status?: string | undefined;
  user_id: string;
  book_id: string;
}
