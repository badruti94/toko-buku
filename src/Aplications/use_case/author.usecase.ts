import { Injectable } from '@nestjs/common';
import { AbstractAuthorRepository } from 'src/Domains/repositories/author.repository';
import { CreateAuthorDto, UpdateAuthorDto } from '../dto/author.dto';
import { Author } from 'src/Domains/entities/author.entity';
import { PaginationQueryParams } from 'src/Commons/dtos/query-params.dto';

@Injectable()
export class AuthorUseCase {
  constructor(private readonly authorRepository: AbstractAuthorRepository) {}

  async createAuthor(authorDto: CreateAuthorDto) {
    const author = new Author();
    Object.assign(author, authorDto);

    return await this.authorRepository.create(author);
  }

  async getAllAuthors(query: PaginationQueryParams) {
    return await this.authorRepository.get(query);
  }

  async getAllAuthorsNoPagination() {
    return await this.authorRepository.getAll();
  }

  async updateAuthor(id: string, authorDto: UpdateAuthorDto) {
    const author = new Author();
    Object.assign(author, authorDto);

    return await this.authorRepository.update(id, author);
  }

  async deleteAuthor(id: string) {
    return await this.authorRepository.delete(id);
  }
}
