import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthorTypeOrmEntity } from '../entities/author.entity';
import { AuthorController } from 'src/Interfaces/http/controllers/author.controller';
import { AbstractAuthorRepository } from 'src/Domains/repositories/author.repository';
import { AuthorRepository } from '../repositories/author.repository';
import { AuthorUseCase } from 'src/Aplications/use_case/author.usecase';

@Module({
  imports: [TypeOrmModule.forFeature([AuthorTypeOrmEntity])],
  controllers: [AuthorController],
  providers: [
    {
      provide: AbstractAuthorRepository,
      useClass: AuthorRepository,
    },
    AuthorUseCase,
  ],
})
export class AuthorModule {}
