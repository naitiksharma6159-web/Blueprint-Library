import apiClient from './axios';

export const getCategoriesApi = async () => {
  const response = await apiClient.get('/categories');
  return response.data;
};

export const getCategoryApi = async (idOrSlug) => {
  const response = await apiClient.get(`/categories/${idOrSlug}`);
  return response.data;
};
