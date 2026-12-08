import { Test, TestingModule } from '@nestjs/testing';
import { CategoryUseCase } from '../category.usecase';
import { AbstractCategoryRepository } from 'src/Domains/repositories/category.repository';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from 'src/Aplications/dto/category.dto';
import { Category } from 'src/Domains/entities/category.entity';
import { ConflictException, NotFoundException } from '@nestjs/common';

describe('CategoryUseCase', () => {
  const mockCategoryRepository = {
    create: jest.fn(),
    get: jest.fn(),
    getById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  let usecase: CategoryUseCase;
  let categoryRepository: typeof mockCategoryRepository;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoryUseCase,
        {
          provide: AbstractCategoryRepository,
          useValue: mockCategoryRepository,
        },
      ],
    }).compile();

    usecase = module.get<CategoryUseCase>(CategoryUseCase);
    categoryRepository = module.get(AbstractCategoryRepository);
  });

  describe('createCategory', () => {
    it('should create category', async () => {
      // Arrange
      const categoryDto: CreateCategoryDto = {
        name: 'Technology',
      };
      const category = new Category();
      Object.assign(category, categoryDto);
      categoryRepository.create.mockResolvedValue(category);

      // Action
      const result = await usecase.createCategory(categoryDto);

      // Assert
      expect(categoryRepository.create).toHaveBeenCalledWith(category);
      expect(result).toStrictEqual(category);
    });
  });

  describe('getAllCategories', () => {
    it('should get all categories', async () => {
      // Arrange
      const categories: Category[] = [
        {
          id: 'category-123',
          name: 'Technology',
        },
      ];
      categoryRepository.get.mockResolvedValue(categories);

      // Action
      const result = await usecase.getAllCategories();

      // Assert
      expect(result).toStrictEqual(categories);
    });
  });

  describe('updateCategory', () => {
    it('should update category', async () => {
      // Arrange
      const id = 'category-123';
      const categoryDto: UpdateCategoryDto = {
        name: 'Science',
      };
      const categoryDiperbarui = new Category();
      Object.assign(categoryDiperbarui, { id });
      Object.assign(categoryDiperbarui, categoryDto);
      categoryRepository.update.mockResolvedValue(categoryDiperbarui);

      const categorySent = new Category();
      Object.assign(categorySent, categoryDto);

      // Action
      const result = await usecase.updateCategory(id, categoryDto);

      // Assert
      expect(categoryRepository.update).toHaveBeenCalledWith(id, categorySent);
      expect(result).toStrictEqual(categoryDiperbarui);
    });
  });

  describe('deleteCategory', () => {
    it('should delete category', async () => {
      // Arrange
      const id = 'category-123';
      const category = new Category();
      Object.assign(category, { id, name: 'Technology' });
      categoryRepository.delete.mockResolvedValue(category);

      // Action
      const result = await usecase.deleteCategory(id);

      // Assert
      expect(categoryRepository.delete).toHaveBeenCalledWith(id);
      expect(result).toStrictEqual(category);
    });
  });

  describe('createCategory (failed)', () => {
    it('should propagate conflict when category already exists', async () => {
      // Arrange
      const categoryDto: CreateCategoryDto = {
        name: 'Technology',
      };
      categoryRepository.create.mockRejectedValue(
        new ConflictException('kategori sudah ada'),
      );

      // Action & Assert
      await expect(usecase.createCategory(categoryDto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('getAllCategories (empty result)', () => {
    it('should return empty list when there is no category', async () => {
      // Arrange
      categoryRepository.get.mockResolvedValue([]);

      // Action
      const result = await usecase.getAllCategories();

      // Assert
      expect(result).toStrictEqual([]);
    });
  });

  describe('updateCategory (failed)', () => {
    it('should propagate not found from repository', async () => {
      // Arrange
      const categoryDto: UpdateCategoryDto = {
        name: 'Science',
      };
      categoryRepository.update.mockRejectedValue(
        new NotFoundException('kategori tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        usecase.updateCategory('category-tidak-ada', categoryDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteCategory (failed)', () => {
    it('should propagate not found from repository', async () => {
      // Arrange
      categoryRepository.delete.mockRejectedValue(
        new NotFoundException('kategori tidak ditemukan'),
      );

      // Action & Assert
      await expect(
        usecase.deleteCategory('category-tidak-ada'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
