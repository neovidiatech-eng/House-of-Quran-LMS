import { useQuery } from '@tanstack/react-query';
import { GetBooksParams } from '../../../types/book';
import { getUserBooks } from '../services/UserBooksService';

export const useUserBooks = (params: GetBooksParams = {}) => {
  return useQuery({
    queryKey: ['user-books', params],
    queryFn: () => getUserBooks(params),
  });
};
