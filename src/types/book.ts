import { Pagination } from './course';

export interface BookItem {
  id: string;
  name: string;
  description: string;
  slug: string;
  type: string;
  is_publish: boolean;
  link: string;
  coverImg: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookFormData {
  name: string;
  description: string;
  slug?: string;
  type: string;
  is_publish: boolean;
  link: string;
  coverImg: string;
}

export interface GetBooksParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface BooksResponse {
  message?: string;
  status?: number;
  lang?: string;
  data?:
    | BookItem[]
    | {
        items?: BookItem[];
        books?: BookItem[];
        pagination?: Pagination;
      };
  items?: BookItem[];
  books?: BookItem[];
}

export interface UserBooksResponse {
  message: string;
  status: number;
  lang: string;
  data: {
    items: BookItem[];
    pagination: Pagination;
  };
}
export interface BooksStatsResponse {
  message?: string;
  status?: number;
  lang?: string;
  data?: {
    allBooks: number;
    is_publish: number;
    draft: number;
  }


}

export interface BookResponse {
  message?: string;
  status?: number;
  lang?: string;
  data?: BookItem;
}
