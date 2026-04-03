import api from '@/lib/axios';
import type { ApiResponse, ProductResponse, CreateProductRequest, UpdateProductRequest } from '@/types';

export const productService = {
  getAll: () =>
    api.get<ApiResponse<ProductResponse[]>>('/products').then(r => r.data.data),

  getById: (id: number) =>
    api.get<ApiResponse<ProductResponse>>(`/products/${id}`).then(r => r.data.data),

  getActive: () =>
    api.get<ApiResponse<ProductResponse[]>>('/products/active').then(r => r.data.data),

  // Admin
  adminGetAll: () =>
    api.get<ApiResponse<ProductResponse[]>>('/admin/products').then(r => r.data.data),

  create: (data: CreateProductRequest) =>
    api.post<ApiResponse<ProductResponse>>('/admin/products', data).then(r => r.data.data),

  update: (id: number, data: UpdateProductRequest) =>
    api.put<ApiResponse<ProductResponse>>(`/admin/products/${id}`, data).then(r => r.data.data),

  delete: (id: number) =>
    api.delete(`/admin/products/${id}`),
};
