import { ApiProperty } from '@nestjs/swagger';
import { BooksResult } from 'src/Commons/interface/book';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { Wishlist } from 'src/Domains/entities/wishlist.entity';

export class CreateWishlistDto {
  @ApiProperty({ example: '50bad21d-2fae-43e5-a95e-2eeca8d8d21f' })
  book_id: string;
}

export class WishlistResponseDto {
  @ApiProperty({ example: 'Data berhasil didapatkan' })
  message: string;

  @ApiProperty({
    example: {
      id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
      user_id: 'b07fcdfa-c586-4b81-ab27-c578d0309969',
      book_id: '50bad21d-2fae-43e5-a95e-2eeca8d8d21f',
    },
  })
  data: Wishlist;
}
export class WishlistsResponseDto {
  @ApiProperty({ example: 'Data berhasil didapatkan' })
  message: string;

  @ApiProperty({
    example: {
      items: [
        {
          id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
          title: 'Frankenstein',
          price: 100,
          cover_url:
            'https://ppujuvnkosgqyeajbcfe.supabase.co/storage/v1/object/public/files/uploads/1789070195021-Screenshot%20from%202026-09-02%2001-01-58.png',
          author: 'Mary Wollstonecraft Shelley',
          category: 'Technology',
        },
      ],
      meta: { page: 1, limit: 10, totalItems: 10, totalPages: 10 },
    },
  })
  data: PaginationResult<BooksResult>;
}

export class IsWishtlistResponseDto {
  @ApiProperty({ example: 'Data berhasil diperoleh' })
  message: string;

  @ApiProperty({ example: true })
  data: boolean;
}
