import apiClient from './axios';

export const getBooksApi = async (params = {}) => {
  const response = await apiClient.get('/books', { params });
  return response.data;
};

export const getBookDetailsApi = async (idOrSlug) => {
  const response = await apiClient.get(`/books/${idOrSlug}`);
  return response.data;
};
