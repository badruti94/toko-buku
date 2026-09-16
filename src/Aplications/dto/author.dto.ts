import { ApiProperty } from '@nestjs/swagger';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { Author } from 'src/Domains/entities/author.entity';

export class CreateAuthorDto {
  @ApiProperty({ example: 'Mary Wollstonecraft Shelley' })
  name: string;
}

export class UpdateAuthorDto implements Partial<CreateAuthorDto> {
  @ApiProperty({ example: 'Mary Wollstonecraft Shelley' })
  name?: string | undefined;
}

export class AuthorResponseDto {
  @ApiProperty({ example: 'Data berhasil diperoleh' })
  message: string;

  @ApiProperty({
    example: {
      id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
      name: 'Mary Wollstonecraft Shelley',
    },
  })
  data: Author;
}

export class AuthorsResponseDto {
  @ApiProperty({ example: 'Data berhasil diperoleh' })
  message: string;

  @ApiProperty({
    example: [
      {
        id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
        name: 'Mary Wollstonecraft Shelley',
      },
    ],
  })
  data: Author[];
}

export class AuthorPaginationResponseDto {
  @ApiProperty({ example: 'Daftar author berhasil didapatkan' })
  message: string;

  @ApiProperty({
    example: {
      items: [
        {
          id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
          name: 'Mary Wollstonecraft Shelley',
        },
      ],
      meta: { page: 1, limit: 1, totalItems: 10, totalPages: 10 },
    },
  })
  data: PaginationResult<Author>;
}
