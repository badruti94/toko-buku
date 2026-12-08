import {
  CategoriesResponseDto,
  CategoryResponseDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from '../category.dto';

describe('Category DTO', () => {
  describe('CreateCategoryDto', () => {
    it('should create CreateCategoryDto object correctly', () => {
      // Arrange
      const payload: object = {
        name: 'Technology',
      };

      // Action
      const createCategoryDto = new CreateCategoryDto();
      Object.assign(createCategoryDto, payload);

      // Assert
      expect(createCategoryDto.name).toEqual('Technology');
    });
  });

  describe('UpdateCategoryDto', () => {
    it('should create UpdateCategoryDto object correctly', () => {
      // Arrange
      const payload: object = {
        name: 'Science',
      };

      // Action
      const updateCategoryDto = new UpdateCategoryDto();
      Object.assign(updateCategoryDto, payload);

      // Assert
      expect(updateCategoryDto.name).toEqual('Science');
    });
  });

  describe('CategoryResponseDto', () => {
    it('should create CategoryResponseDto object correctly', () => {
      // Arrange
      const payload: CategoryResponseDto = {
        message: 'Data berhasil didapatkan',
        data: {
          id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
          name: 'Technology',
        },
      };

      // Action
      const categoryResponseDto = new CategoryResponseDto();
      Object.assign(categoryResponseDto, payload);

      // Assert
      expect(categoryResponseDto.message).toEqual(payload.message);
      expect(categoryResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('CategoriesResponseDto', () => {
    it('should create CategoriesResponseDto object correctly', () => {
      // Arrange
      const payload: CategoriesResponseDto = {
        message: 'Data berhasil didapatkan',
        data: [
          {
            id: 'e3d52a00-da5d-40c4-bb3c-557b594565f9',
            name: 'Technology',
          },
        ],
      };

      // Action
      const categoriesResponseDto = new CategoriesResponseDto();
      Object.assign(categoriesResponseDto, payload);

      // Assert
      expect(categoriesResponseDto.message).toEqual(payload.message);
      expect(categoriesResponseDto.data).toStrictEqual(payload.data);
    });
  });

  describe('DTO as data container (no validation)', () => {
    it('should leave every declared field undefined on fresh instance', () => {
      // Action
      const create = new CreateCategoryDto();
      const update = new UpdateCategoryDto();

      // Assert
      expect(Object.keys(create)).toStrictEqual(['name']);
      expect(create.name).toBeUndefined();
      expect(update.name).toBeUndefined();
    });

    it('should keep name empty because validation lives in zod', () => {
      // Arrange
      const create = new CreateCategoryDto();

      // Action
      create.name = '';

      // Assert
      expect(create.name).toEqual('');
    });

    it('should carry empty category list', () => {
      // Arrange
      const res = new CategoriesResponseDto();

      // Action
      res.message = 'Data berhasil didapatkan';
      res.data = [];

      // Assert
      expect(res.data).toHaveLength(0);
    });
  });
});
