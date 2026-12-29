import api from '../../../lib/axios';
import { GetBooksParams, UserBooksResponse } from '../../../types/book';

export const getUserBooks = async (params?: GetBooksParams): Promise<UserBooksResponse> => {
  const response = await api.get<UserBooksResponse>('/books/users', { params });
  return response.data;
};
