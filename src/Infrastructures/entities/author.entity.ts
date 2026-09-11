import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('authors')
export class AuthorTypeOrmEntity {
  @PrimaryGeneratedColumn()
  id: string;

  @Column()
  name: string;
}
