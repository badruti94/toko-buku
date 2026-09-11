import { Injectable } from '@nestjs/common';
import { AbstractBookRepository } from 'src/Domains/repositories/book.repository';
import { CreateBookDto, UpdateBookDto } from '../dto/book.dto';
import { Book } from 'src/Domains/entities/book.entitiy';
import { BookQueryParams } from 'src/Commons/dtos/query-params.dto';

@Injectable()
export class BookUseCase {
  constructor(private readonly bookRepository: AbstractBookRepository) {}

  async createBook(bookDto: CreateBookDto) {
    const book = new Book();
    Object.assign(book, bookDto);

    return await this.bookRepository.create(book);
  }

  async getAllBooks(query: BookQueryParams) {
    return await this.bookRepository.get(query);
  }

  async getBookDetail(id: string) {
    return await this.bookRepository.getDetailById(id);
  }

  async updateBook(id: string, bookDto: UpdateBookDto) {
    const book = new Book();
    Object.assign(book, bookDto);

    return await this.bookRepository.update(id, book);
  }

  async deleteBook(id: string) {
    return await this.bookRepository.delete(id);
  }
}
