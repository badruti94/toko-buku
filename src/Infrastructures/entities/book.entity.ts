import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('books')
export class BookTypeOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column()
  description: string;

  @Column()
  price: number;

  @Column()
  page: number;

  @Column()
  year: number;

  @Column()
  cover_url: string;

  @Column()
  file_url: string;

  @Column()
  author_id: string;

  @Column()
  category_id: string;
}
