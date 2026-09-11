import { ApiProperty } from '@nestjs/swagger';
import { Category } from 'src/Domains/entities/category.entity';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Technology' })
  name: string;
}

export class UpdateCategoryDto implements Partial<CreateCategoryDto> {
  @ApiProperty({ example: 'Technology' })
  name?: string | undefined;
}

export class CategoryResponseDto {
  @ApiProperty({ example: 'Data berhasil didapatkan' })
  message: string;

  @ApiProperty({
    example: {
      id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
      name: 'Technology',
    },
  })
  data: Category;
}

export class CategoriesResponseDto {
  @ApiProperty({ example: 'Data berhasil didapatkan' })
  message: string;

  @ApiProperty({
    example: [
      {
        id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
        name: 'Technology',
      },
    ],
  })
  data: Category[];
}
