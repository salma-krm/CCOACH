import api from '@/lib/axios';
import type { ApiResponse, CoachProfileResponse, UpdateCoachProfileRequest, ClientProfileResponse, ProgramResponse, CreateProgramRequest, VideoResponse, CreateVideoRequest, UpdateVideoRequest } from '@/types';

export const coachService = {
  getProfile: () =>
    api.get<ApiResponse<CoachProfileResponse>>('/coach/profile').then(r => r.data.data),

  updateProfile: (data: UpdateCoachProfileRequest) =>
    api.put<ApiResponse<CoachProfileResponse>>('/coach/profile', data).then(r => r.data.data),

  getClients: () =>
    api.get<ApiResponse<ClientProfileResponse[]>>('/coach/clients').then(r => r.data.data),

  getPrograms: () =>
    api.get<ApiResponse<ProgramResponse[]>>('/coach/programs').then(r => r.data.data),

  getProgramById: (id: number) =>
    api.get<ApiResponse<ProgramResponse>>(`/coach/programs/${id}`).then(r => r.data.data),

  createProgram: (data: CreateProgramRequest) =>
    api.post<ApiResponse<ProgramResponse>>('/coach/programs', data).then(r => r.data.data),

  updateProgram: (id: number, data: CreateProgramRequest) =>
    api.put<ApiResponse<ProgramResponse>>(`/coach/programs/${id}`, data).then(r => r.data.data),

  deleteProgram: (id: number) =>
    api.delete(`/coach/programs/${id}`),

  assignProgram: (programId: number, clientId: number) =>
    api.post<ApiResponse<void>>(`/coach/programs/${programId}/assign/${clientId}`),

  getVideos: () =>
    api.get<ApiResponse<VideoResponse[]>>('/coach/videos').then(r => r.data.data),

  createVideo: (data: CreateVideoRequest) =>
    api.post<ApiResponse<VideoResponse>>('/coach/videos', data).then(r => r.data.data),

  updateVideo: (id: number, data: UpdateVideoRequest) =>
    api.put<ApiResponse<VideoResponse>>(`/coach/videos/${id}`, data).then(r => r.data.data),

  deleteVideo: (id: number) =>
    api.delete(`/coach/videos/${id}`),
};
