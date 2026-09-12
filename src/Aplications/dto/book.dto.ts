import { ApiProperty } from '@nestjs/swagger';
import type { BookResult, BooksResult } from 'src/Commons/interface/book';
import { PaginationResult } from 'src/Commons/results/pagination.result';
import { Book } from 'src/Domains/entities/book.entitiy';

export class CreateBookDto {
  @ApiProperty({ example: 'Frankenstein' })
  title: string;

  @ApiProperty({
    example:
      'Frankenstein, Or, The Modern Prometheus" by Mary Wollstonecraft Shelley is a Gothic novel published in 1818. It tells the story of Victor Frankenstein, a young scientist who creates a living creature from assembled body parts in an unorthodox experiment. When the creature awakens, Victor flees in horror, abandoning his creation. ',
  })
  description: string;

  @ApiProperty({ example: 120 })
  price: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 2026 })
  year: number;

  @ApiProperty({
    example:
      'https://ppujuvnkosgqyeajbcfe.supabase.co/storage/v1/object/public/files/uploads/1789070195021-Screenshot%20from%202026-09-02%2001-01-58.png',
  })
  cover_url: string;

  @ApiProperty({
    example:
      'https://ppujuvnkosgqyeajbcfe.supabase.co/storage/v1/object/public/files/uploads/1789117665347-pg928-images-3.epub',
  })
  file_url: string;

  @ApiProperty({ example: '95e83029-3732-4d8a-a944-698b76aac84a' })
  author_id: string;

  @ApiProperty({ example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9' })
  category_id: string;
}

export class UpdateBookDto implements Partial<CreateBookDto> {
  @ApiProperty({ example: 'Frankenstein' })
  title?: string | undefined;

  @ApiProperty({
    example:
      'Frankenstein; Or, The Modern Prometheus" by Mary Wollstonecraft Shelley is a Gothic novel published in 1818. It tells the story of Victor Frankenstein, a young scientist who creates a living creature from assembled body parts in an unorthodox experiment. When the creature awakens, Victor flees in horror, abandoning his creation. ',
  })
  description?: string | undefined;

  @ApiProperty({ example: 120 })
  price?: number | undefined;

  @ApiProperty({ example: 1 })
  page?: number | undefined;

  @ApiProperty({ example: 2026 })
  year?: number | undefined;

  @ApiProperty({
    example:
      'https://ppujuvnkosgqyeajbcfe.supabase.co/storage/v1/object/public/files/uploads/1789070195021-Screenshot%20from%202026-09-02%2001-01-58.png',
  })
  cover_url?: string | undefined;

  @ApiProperty({
    example:
      'https://ppujuvnkosgqyeajbcfe.supabase.co/storage/v1/object/public/files/uploads/1789117665347-pg928-images-3.epub',
  })
  file_url?: string | undefined;

  @ApiProperty({ example: '95e83029-3732-4d8a-a944-698b76aac84a' })
  author_id?: string | undefined;

  @ApiProperty({ example: 'e3d52a00-da5d-40c4-bb3c-557b594565f9' })
  category_id?: string | undefined;
}

export class BookResponseDto {
  @ApiProperty({ example: 'Data berhasil diperoleh' })
  message: string;

  @ApiProperty({
    example: {
      id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
      title: 'Frankenstein',
      description:
        'Frankenstein, Or, The Modern Prometheus" by Mary Wollstonecraft Shelley is a Gothic novel published in 1818. It tells the story of Victor Frankenstein, a young scientist who creates a living creature from assembled body parts in an unorthodox experiment. When the creature awakens, Victor flees in horror, abandoning his creation. ',
      price: 120,
      page: 1,
      year: 2026,
      cover_url:
        'https://ppujuvnkosgqyeajbcfe.supabase.co/storage/v1/object/public/files/uploads/1789070195021-Screenshot%20from%202026-09-02%2001-01-58.png',
      file_url:
        'https://ppujuvnkosgqyeajbcfe.supabase.co/storage/v1/object/public/files/uploads/1789117665347-pg928-images-3.epub',
      author_id: '95e83029-3732-4d8a-a944-698b76aac84a',
      category_id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
    },
  })
  data: Book;
}

export class BookPaginationResponseDto {
  @ApiProperty({ example: 'Data berhasil diperoleh' })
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
      meta: { page: 1, limit: 1, totalItems: 10, totalPages: 10 },
    },
  })
  data: PaginationResult<BooksResult>;
}

export class BookDetailResponseDto {
  @ApiProperty({ example: 'Data berhasil diperoleh' })
  message: string;

  @ApiProperty({
    example: {
      id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
      title: 'Frankenstein',
      description:
        'Frankenstein, Or, The Modern Prometheus" by Mary Wollstonecraft Shelley is a Gothic novel published in 1818. It tells the story of Victor Frankenstein, a young scientist who creates a living creature from assembled body parts in an unorthodox experiment. When the creature awakens, Victor flees in horror, abandoning his creation. ',
      price: 120,
      page: 1,
      year: 2026,
      cover_url:
        'https://ppujuvnkosgqyeajbcfe.supabase.co/storage/v1/object/public/files/uploads/1789070195021-Screenshot%20from%202026-09-02%2001-01-58.png',
      file_url:
        'https://ppujuvnkosgqyeajbcfe.supabase.co/storage/v1/object/public/files/uploads/1789117665347-pg928-images-3.epub',
      author: 'Mary Wollstonecraft Shelley',
      category: 'Technology',
    },
  })
  data: BookResult;
}

export class IsBoughtResponseDto {
  @ApiProperty({ example: 'Data berhasil diperoleh' })
  message: string;

  @ApiProperty({ example: true })
  data: boolean;
}

export class BookUrlResponseDto {
  @ApiProperty({ example: 'Data berhasil diperoleh' })
  message: string;

  @ApiProperty({
    example:
      'https://ppujuvnkosgqyeajbcfe.supabase.co/storage/v1/object/public/files/uploads/1789117665347-pg928-images-3.epub',
  })
  data: string;
}
