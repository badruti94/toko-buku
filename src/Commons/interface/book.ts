export interface BooksResult {
  id: string;
  title: string;
  price: number;
  cover_url: string;
  author: string;
  category: string;
}

export interface BookResult {
  id: string;
  title: string;
  description: string;
  price: number;
  page: number;
  year: number;
  cover_url: string;
  file_url: string;
  author: string;
  category: string;
}
