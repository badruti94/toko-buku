import { Category } from 'src/Domains/entities/category.entity';
import { AbstractCategoryRepository } from 'src/Domains/repositories/category.repository';
import { Repository } from 'typeorm';
import { CategoryTypeOrmEntity } from '../entities/category.entity';
import { NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

export class CategoryRepository extends AbstractCategoryRepository {
  constructor(
    @InjectRepository(CategoryTypeOrmEntity)
    private readonly userModel: Repository<CategoryTypeOrmEntity>,
  ) {
    super();
  }

  async create(category: Category): Promise<Category> {
    return await this.userModel.save(category);
  }

  async get(): Promise<Category[]> {
    return await this.userModel.find({ order: { name: 'ASC' } });
  }

  async getById(id: string): Promise<Category | null> {
    const category = await this.userModel.findOneBy({ id });
    if (!category) throw new NotFoundException('kategori tidak ditemukan');
    return category;
  }

  async update(id: string, category: Category): Promise<Category | null> {
    const updated = await this.userModel.update({ id }, category);
    if (!updated.affected)
      throw new NotFoundException('kategori tidak ditemukan');
    return await this.getById(id);
  }

  async delete(id: string): Promise<Category | null> {
    const category = await this.getById(id);

    const deleted = await this.userModel.delete({ id });
    if (!deleted.affected)
      throw new NotFoundException('kategori tidak ditemukan');

    return category;
  }
}
