import { Injectable } from '@nestjs/common';
import { CreateCategoryDto, UpdateCategoryDto } from '../dto/category.dto';
import { AbstractCategoryRepository } from 'src/Domains/repositories/category.repository';
import { Category } from 'src/Domains/entities/category.entity';

@Injectable()
export class CategoryUseCase {
  constructor(
    private readonly categoryRepository: AbstractCategoryRepository,
  ) {}

  async createCategory(categoryDto: CreateCategoryDto) {
    const category = new Category();
    Object.assign(category, categoryDto);

    return await this.categoryRepository.create(category);
  }

  async getAllCategories() {
    return await this.categoryRepository.get();
  }

  async updateCategory(id: string, categoryDto: UpdateCategoryDto) {
    const category = new Category();
    Object.assign(category, categoryDto);

    return await this.categoryRepository.update(id, category);
  }

  async deleteCategory(id: string) {
    return await this.categoryRepository.delete(id);
  }
}
