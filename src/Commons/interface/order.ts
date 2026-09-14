export interface OrderResult {
  id: string;
  book_id: string;
  title: string;
  price: number;
  total_payment: number;
  payment_number: string;
  expired_at: string;
  payment_status?: string | null;
}

export interface OrdersResult {
  id: string;
  title: string;
  total_payment: number;
  payment_status?: string | null;
  created_at: string;
}
