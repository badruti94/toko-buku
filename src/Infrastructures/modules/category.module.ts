import { Module } from '@nestjs/common';
import { AbstractCategoryRepository } from 'src/Domains/repositories/category.repository';
import { CategoryController } from 'src/Interfaces/http/controllers/category.controller';
import { CategoryRepository } from '../repositories/category.repository';
import { CategoryUseCase } from 'src/Aplications/use_case/category.usecase';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoryTypeOrmEntity } from '../entities/category.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CategoryTypeOrmEntity])],
  controllers: [CategoryController],
  providers: [
    {
      provide: AbstractCategoryRepository,
      useClass: CategoryRepository,
    },
    CategoryUseCase,
  ],
})
export class CategoryModule {}
