import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookTypeOrmEntity } from '../entities/book.entity';
import { BookController } from 'src/Interfaces/http/controllers/book.controller';
import { AbstractBookRepository } from 'src/Domains/repositories/book.repository';
import { BookRepository } from '../repositories/book.repository';
import { BookUseCase } from 'src/Aplications/use_case/book.usecase';
import { AbstractOrderRepository } from 'src/Domains/repositories/order.repository';
import { OrderRepository } from '../repositories/order.repository';
import { OrderTypeOrmEntity } from '../entities/order.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BookTypeOrmEntity, OrderTypeOrmEntity])],
  controllers: [BookController],
  providers: [
    {
      provide: AbstractBookRepository,
      useClass: BookRepository,
    },
    {
      provide: AbstractOrderRepository,
      useClass: OrderRepository,
    },
    BookUseCase,
  ],
})
export class BookModule {}
