import { ApiProperty } from '@nestjs/swagger';

export class PaginationQueryParams {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;
}
