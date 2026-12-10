import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PaginationQueryParams {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;
}

export class QueryParams {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiPropertyOptional({ example: 'title:asc' })
  sort: string;

  @ApiPropertyOptional()
  search: string;

  @ApiPropertyOptional({ enum: ['title', 'category', 'author'] })
  searchField: string;
}

export class BookQueryParams extends QueryParams {
  @ApiPropertyOptional({ example: 100 })
  minPrice: number;

  @ApiPropertyOptional({ example: 100000 })
  maxPrice: number;

  @ApiPropertyOptional({ example: '4fce85da-a396-4935-af81-ef5ba72a9132' })
  category_id: string;
}

export class OrderQueryParams {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiPropertyOptional({
    enum: ['pending', 'completed'],
  })
  payment_status: string;
}
