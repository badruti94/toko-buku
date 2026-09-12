import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WishlistTypeOrmEntity } from '../entities/wishlist.entity';
import { WishlistController } from 'src/Interfaces/http/controllers/wishlist.controller';
import { AbstractWishlistRepository } from 'src/Domains/repositories/wishlist.repository';
import { WishlistRepository } from '../repositories/wishlist.repository';
import { WishlistUseCase } from 'src/Aplications/use_case/wishlist.usecase';

@Module({
  imports: [TypeOrmModule.forFeature([WishlistTypeOrmEntity])],
  controllers: [WishlistController],
  providers: [
    {
      provide: AbstractWishlistRepository,
      useClass: WishlistRepository,
    },
    WishlistUseCase,
  ],
})
export class WishlistModule {}
