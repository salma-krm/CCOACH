import api from '@/lib/axios';
import type { ApiResponse, CategoryResponse, CreateCategoryRequest } from '@/types';

export const categoryService = {
  getAll: () =>
    api.get<ApiResponse<CategoryResponse[]>>('/categories').then(r => r.data.data),

  getById: (id: number) =>
    api.get<ApiResponse<CategoryResponse>>(`/categories/${id}`).then(r => r.data.data),

  // Admin
  adminGetAll: () =>
    api.get<ApiResponse<CategoryResponse[]>>('/admin/categories').then(r => r.data.data),

  create: (data: CreateCategoryRequest) =>
    api.post<ApiResponse<CategoryResponse>>('/admin/categories', data).then(r => r.data.data),

  update: (id: number, data: CreateCategoryRequest) =>
    api.put<ApiResponse<CategoryResponse>>(`/admin/categories/${id}`, data).then(r => r.data.data),

  delete: (id: number) =>
    api.delete(`/admin/categories/${id}`),
};
