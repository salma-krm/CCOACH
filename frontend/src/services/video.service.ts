import api from '@/lib/axios';
import type { ApiResponse, VideoResponse } from '@/types';

export const videoService = {
  getAll: () =>
    api.get<ApiResponse<VideoResponse[]>>('/videos').then(r => r.data.data),

  getById: (id: number) =>
    api.get<ApiResponse<VideoResponse>>(`/videos/${id}`).then(r => r.data.data),

  getFree: () =>
    api.get<ApiResponse<VideoResponse[]>>('/videos/free').then(r => r.data.data),
};
