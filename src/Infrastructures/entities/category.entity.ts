import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('categories')
export class CategoryTypeOrmEntity {
  @PrimaryGeneratedColumn()
  id: string;

  @Column()
  name: string;
}
