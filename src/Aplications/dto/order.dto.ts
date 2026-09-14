import { ApiProperty } from '@nestjs/swagger';
import type { OrderResult, OrdersResult } from 'src/Commons/interface/order';
import { PaginationResult } from 'src/Commons/results/pagination.result';

export class CreateOrderDto {
  @ApiProperty({ example: 90000 })
  amount: number;
  @ApiProperty({ example: '50bad21d-2fae-43e5-a95e-2eeca8d8d21f' })
  book_id: string;
}

export class CreateOrderResponseDto {
  @ApiProperty({ example: 'Order berhasil dibuat' })
  message: string;

  @ApiProperty({
    example: {
      orderId: '9ab659f3-12c0-41b0-bdfb-863102907d76',
    },
  })
  data: {
    orderId: string;
  };
}

export class StatusResponseDto {
  @ApiProperty({ example: 'Status berhasil didapatkan' })
  message: string;

  @ApiProperty({
    example: {
      paymentStatus: 'completed',
    },
  })
  data: {
    paymentStatus: string;
  };
}

// export interface OrdersResult {
//   id: string;
//   title: string;
//   total_payment: number;
//   payment_status?: string | null;
//   created_at: string;
// }

export class OrderPaginationResponseDto {
  @ApiProperty({ example: 'Daftar order berhasil didapatkan' })
  message: string;

  @ApiProperty({
    example: {
      items: [
        {
          id: '9ab659f3-12c0-41b0-bdfb-863102907d76',
          title: 'Frankenstein',
          total_payment: 100000,
          payment_status: 'completed',
        },
      ],
      meta: { page: 1, limit: 10, totalItems: 10, totalPages: 10 },
    },
  })
  data: PaginationResult<OrdersResult>;
}

// export interface OrderResult {
//   id: string;
//   title: string;
//   price: number;
//   total_payment: number;
//   payment_number: string;
//   expired_at: string;
//   payment_status?: string | null;
// }
export class OrderDetailResponseDto {
  @ApiProperty({ example: 'Mengambil detail pesanan berdasarkan ID' })
  message: string;

  @ApiProperty({
    example: {
      id: 'a4ac5372-1bbd-4535-881d-25d894914159',
      book_id: 'c40ddaf3-d06a-4cc1-b7ea-8409fac9ba4e',
      title: 'Strategi Bisnis Digital Vol. 4',
      price: 90000,
      total_payment: 100000,
      payment_number:
        'THIS.IS.JUST.AN.EXAMPLE.FOR.SANDBOX.00020101021226610016ID.CO.SHOPEE.WWW01189360091800216005230208216005230303UME51440014ID.CO.QRIS.WWW.11111',
      expired_at: '2026-09-04 10:18:05.722+07',
      payment_status: 'completed',
    },
  })
  data: OrderResult;
}
