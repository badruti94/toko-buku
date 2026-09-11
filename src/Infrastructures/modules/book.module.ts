import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookTypeOrmEntity } from '../entities/book.entity';
import { BookController } from 'src/Interfaces/http/controllers/book.controller';
import { AbstractBookRepository } from 'src/Domains/repositories/book.repository';
import { BookRepository } from '../repositories/book.repository';
import { BookUseCase } from 'src/Aplications/use_case/book.usecase';

@Module({
  imports: [TypeOrmModule.forFeature([BookTypeOrmEntity])],
  controllers: [BookController],
  providers: [
    {
      provide: AbstractBookRepository,
      useClass: BookRepository,
    },
    BookUseCase,
  ],
})
export class BookModule {}
