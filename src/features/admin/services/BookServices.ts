import api from "../../../lib/axios";
import {
  BookResponse,
  BooksResponse,
  BooksStatsResponse,
  GetBooksParams,
} from "../../../types/book";

export const getBooks = async (
  params?: GetBooksParams,
): Promise<BooksResponse> => {
  const response = await api.get<BooksResponse>("/books", { params });
  return response.data;
};
export const getBooksStats = async (): Promise<BooksStatsResponse> => {
  const response = await api.get<BooksStatsResponse>("/books/stats");
  return response.data;
};

export const getBookById = async (id: string): Promise<BookResponse> => {
  const response = await api.get<BookResponse>(`/books/${id}`);
  return response.data;
};

export const createBook = async (bookData: FormData): Promise<BookResponse> => {
  const response = await api.post<BookResponse>("/books", bookData);
  return response.data;
};

export const updateBook = async (
  id: string,
  bookData: FormData,
): Promise<BookResponse> => {
  const response = await api.patch<BookResponse>(`/books/${id}`, bookData);
  return response.data;
};

export const updateBookImage = async (
  id: string,
  imageData: FormData,
): Promise<BookResponse> => {

    console.log("FormData entries:");

  for (const [key, value] of imageData.entries()) {
    console.log(key, value);
  }

  const response = await api.patch<BookResponse>(
    `/books/image/${id}`,
    imageData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );
  return response.data;
};

export const deleteBook = async (id: string): Promise<BookResponse> => {
  const response = await api.delete<BookResponse>(`/books/${id}`);
  return response.data;
};

export const getUserBooks = async (
  params?: GetBooksParams,
): Promise<BooksResponse> => {
  const response = await api.get<BooksResponse>("/books/users", { params });
  return response.data;
};
