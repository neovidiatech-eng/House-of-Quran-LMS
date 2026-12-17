
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { GetBooksParams, BooksStatsResponse } from "../../../types/book";

import {
  createBook,
  deleteBook,
  getBookById,
  getBooks,
  getBooksStats,
  getUserBooks,
  updateBook,
  updateBookImage,
} from "../services/BookServices";

import { CoverFormValues } from "../../../lib/schemas/bookSchema";

/**
 * Invalidate all books-related queries.
 * This makes active queries refetch automatically.
 */
const invalidateBooksQueries = async (
  queryClient: ReturnType<typeof useQueryClient>
) => {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: ["books"],
    }),

    queryClient.invalidateQueries({
      queryKey: ["books_stats"],
    }),

    queryClient.invalidateQueries({
      queryKey: ["book"],
    }),

    queryClient.invalidateQueries({
      queryKey: ["user-books"],
    }),
  ]);
};

/**
 * Get all books
 */
export const useBooks = (params?: GetBooksParams) => {
  return useQuery({
    queryKey: ["books", params],
    queryFn: () => getBooks(params),
  });
};

/**
 * Get books statistics
 */
export const useBookStats = () => {
  return useQuery<BooksStatsResponse>({
    queryKey: ["books_stats"],
    queryFn: () => getBooksStats(),
  });
};

/**
 * Get single book
 */
export const useBook = (id: string) => {
  return useQuery({
    queryKey: ["book", id],
    queryFn: () => getBookById(id),
    enabled: !!id,
  });
};

/**
 * Get current user's books
 */
export const useUserBooks = (
  params?: GetBooksParams,
  enabled = true
) => {
  return useQuery({
    queryKey: ["user-books", params],
    queryFn: () => getUserBooks(params),
    enabled,
  });
};

/**
 * Create book
 */
export const useCreateBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBook,

    onSuccess: async () => {
      await invalidateBooksQueries(queryClient);
    },
  });
};

/**
 * Update book
 */
export const useUpdateBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      bookData,
    }: {
      id: string;
      bookData: any;
    }) => updateBook(id, bookData as FormData),

    onSuccess: async () => {
      await invalidateBooksQueries(queryClient);
    },
  });
};

/**
 * Update book image
 */
export const useUpdateBookImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      imageData,
    }: {
      id: string;
      imageData: any;
    }) => updateBookImage(id, imageData as FormData),

    onSuccess: async () => {
      await invalidateBooksQueries(queryClient);
    },
  });
};

/**
 * Delete book
 */
export const useDeleteBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteBook(id),

    onSuccess: async () => {
      await invalidateBooksQueries(queryClient);
    },
  });
};
