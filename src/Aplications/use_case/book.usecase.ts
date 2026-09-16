import { ForbiddenException, Injectable } from '@nestjs/common';
import { AbstractBookRepository } from 'src/Domains/repositories/book.repository';
import { CreateBookDto, UpdateBookDto } from '../dto/book.dto';
import { Book } from 'src/Domains/entities/book.entitiy';
import { BookQueryParams } from 'src/Commons/dtos/query-params.dto';
import { AbstractOrderRepository } from 'src/Domains/repositories/order.repository';

@Injectable()
export class BookUseCase {
  constructor(
    private readonly bookRepository: AbstractBookRepository,
    private readonly orderRepository: AbstractOrderRepository,
  ) {}

  async createBook(bookDto: CreateBookDto) {
    const book = new Book();
    Object.assign(book, bookDto);

    return await this.bookRepository.create(book);
  }

  async getAllBooks(query: BookQueryParams) {
    return await this.bookRepository.get(query);
  }

  async getBookById(id: string) {
    return await this.bookRepository.getById(id);
  }

  async getBookDetail(id: string) {
    return await this.bookRepository.getDetailById(id);
  }

  async getBookUrl(userId: string, id: string) {
    const isBought = await this.orderRepository.isBought(userId, id);
    if (!isBought) throw new ForbiddenException('Buku belum dibeli');

    const book = await this.bookRepository.getById(id);
    return book?.file_url as string;
  }

  async updateBook(id: string, bookDto: UpdateBookDto) {
    const book = new Book();
    Object.assign(book, bookDto);

    return await this.bookRepository.update(id, book);
  }

  async deleteBook(id: string) {
    return await this.bookRepository.delete(id);
  }

  async isBought(userId: string, id: string) {
    return await this.orderRepository.isBought(userId, id);
  }
}
