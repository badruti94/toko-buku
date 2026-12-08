import { Test, TestingModule } from '@nestjs/testing';
import { CategoryController } from '../category.controller';
import { CategoryUseCase } from 'src/Aplications/use_case/category.usecase';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from 'src/Aplications/dto/category.dto';
import { HttpOkDto } from 'src/Aplications/dto';
import { Category } from 'src/Domains/entities/category.entity';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  PipeTransform,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { ZodValidationPipe } from 'src/Interfaces/pipes/zod-validation.pipe';
import { IdParamsSchema } from 'src/Interfaces/validations';
import {
  createCategorySchema,
  updateCategorySchema,
} from 'src/Interfaces/validations/category.validation';
type Handler = (...args: never[]) => unknown;
const proto = CategoryController.prototype as unknown as Record<
  string,
  Handler
>;

describe('CategoryController', () => {
  const mockCategoryUseCase = {
    createCategory: jest.fn(),
    getAllCategories: jest.fn(),
    updateCategory: jest.fn(),
    deleteCategory: jest.fn(),
  };

  let controller: CategoryController;
  let usecase: typeof mockCategoryUseCase;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoryController],
      providers: [
        {
          provide: CategoryUseCase,
          useValue: mockCategoryUseCase,
        },
      ],
    }).compile();

    controller = module.get<CategoryController>(CategoryController);
    usecase = module.get(CategoryUseCase);
  });

  describe('POST /categories', () => {
    it('should create category', async () => {
      // Arrange
      const categoryDto: CreateCategoryDto = {
        name: 'Technology',
      };
      const category: Category = {
        id: 'category-123',
        name: 'Technology',
      };
      const httpResponseOk: HttpOkDto<Category> = {
        message: 'Kategori berhasil ditambahkan',
        data: category,
      };
      usecase.createCategory.mockResolvedValue(category);

      // Action
      const result = await controller.createCategory(categoryDto);

      // Assert
      expect(usecase.createCategory).toHaveBeenCalledWith(categoryDto);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('GET /categories', () => {
    it('should return list of categories', async () => {
      // Arrange
      const categories: Category[] = [
        {
          id: 'category-123',
          name: 'Technology',
        },
      ];
      const httpResponseOk: HttpOkDto<Category[]> = {
        message: 'Daftar kategori berhasil didapatkan',
        data: categories,
      };
      usecase.getAllCategories.mockResolvedValue(categories);

      // Action
      const result = await controller.getAllCategories();

      // Assert
      expect(usecase.getAllCategories).toHaveBeenCalled();
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('PUT /categories/:id', () => {
    it('should update category', async () => {
      // Arrange
      const id = 'category-123';
      const categoryDto: UpdateCategoryDto = {
        name: 'Science',
      };
      const category: Category = {
        id,
        name: 'Science',
      };
      const httpResponseOk: HttpOkDto<Category | null> = {
        message: 'Kategori berhasil diubah',
        data: category,
      };
      usecase.updateCategory.mockResolvedValue(category);

      // Action
      const result = await controller.updateCategory(id, categoryDto);

      // Assert
      expect(usecase.updateCategory).toHaveBeenCalledWith(id, categoryDto);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  describe('DELETE /categories/:id', () => {
    it('should delete category', async () => {
      // Arrange
      const id = 'category-123';
      const category: Category = {
        id,
        name: 'Technology',
      };
      const httpResponseOk: HttpOkDto<Category | null> = {
        message: 'Kategori berhasil dihapus',
        data: category,
      };
      usecase.deleteCategory.mockResolvedValue(category);

      // Action
      const result = await controller.deleteCategory(id);

      // Assert
      expect(usecase.deleteCategory).toHaveBeenCalledWith(id);
      expect(result).toStrictEqual(httpResponseOk);
    });
  });

  const reflector = new Reflector();

  describe('endpoint authorization', () => {
    it('should only allow admin to create, update and delete category', () => {
      // Assert
      expect(reflector.get(Roles, proto.createCategory)).toEqual(['admin']);
      expect(reflector.get(Roles, proto.updateCategory)).toEqual(['admin']);
      expect(reflector.get(Roles, proto.deleteCategory)).toEqual(['admin']);
    });

    it('should keep category listing open', () => {
      // Assert
      expect(reflector.get(Roles, proto.getAllCategories)).toBeUndefined();
      expect(
        reflector.get<Handler[]>('__guards__', proto.getAllCategories),
      ).toBeUndefined();
    });
  });

  describe('reject invalid input', () => {
    it('should declare zod validation pipe on create endpoint', () => {
      // Arrange
      const pipes =
        reflector.get<PipeTransform[]>('__pipes__', proto.createCategory) ?? [];

      // Assert
      expect(pipes[0]).toBeInstanceOf(ZodValidationPipe);
    });

    it('should reject empty body and too short name', () => {
      // Arrange
      const pipe = new ZodValidationPipe(createCategorySchema);

      // Action & Assert
      expect(() => {
        pipe.transform({});
      }).toThrow(BadRequestException);
      expect(() => {
        pipe.transform({ name: 'ab' });
      }).toThrow(BadRequestException);
    });

    it('should allow partial update but reject wrong type', () => {
      // Arrange
      const pipe = new ZodValidationPipe(updateCategorySchema);

      // Action & Assert
      expect(pipe.transform({})).toStrictEqual({});
      expect(() => {
        pipe.transform({ name: 123 });
      }).toThrow(BadRequestException);
    });

    it('should reject id that is not uuid', () => {
      // Arrange
      const pipe = new ZodValidationPipe(IdParamsSchema);

      // Action & Assert
      expect(() => {
        pipe.transform('category-123');
      }).toThrow(BadRequestException);
    });
  });

  describe('failure path (use case error propagated)', () => {
    it('should propagate conflict when category already exists', async () => {
      // Arrange
      usecase.createCategory.mockRejectedValue(
        new ConflictException('kategori sudah ada'),
      );

      // Action & Assert
      await expect(
        controller.createCategory({ name: 'Technology' }),
      ).rejects.toThrow(ConflictException);
    });

    it('should propagate error when list of categories cannot be read', async () => {
      // Arrange
      usecase.getAllCategories.mockRejectedValue(new Error('DB putus'));

      // Action & Assert
      await expect(controller.getAllCategories()).rejects.toThrow('DB putus');
    });

    it('should propagate not found on update and delete', async () => {
      // Arrange
      usecase.updateCategory.mockRejectedValue(
        new NotFoundException('kategori tidak ditemukan'),
      );
      usecase.deleteCategory.mockRejectedValue(
        new NotFoundException('kategori tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        controller.updateCategory('category-tidak-ada', { name: 'Science' }),
      ).rejects.toThrow(NotFoundException);
      await expect(
        controller.deleteCategory('category-tidak-ada'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
