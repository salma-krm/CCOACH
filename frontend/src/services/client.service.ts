import api from '@/lib/axios';
import type { ApiResponse, ClientProfileResponse, UpdateClientProfileRequest, CoachProfileResponse, ProgramResponse, AutoGenerateProgramRequest } from '@/types';

export const clientService = {
  getProfile: () =>
    api.get<ApiResponse<ClientProfileResponse>>('/client/profile').then(r => r.data.data),

  updateProfile: (data: UpdateClientProfileRequest) =>
    api.put<ApiResponse<ClientProfileResponse>>('/client/profile', data).then(r => r.data.data),

  getCoaches: () =>
    api.get<ApiResponse<CoachProfileResponse[]>>('/client/coaches').then(r => r.data.data),

  assignCoach: (coachId: number) =>
    api.post<ApiResponse<ClientProfileResponse>>(`/client/coaches/${coachId}/assign`).then(r => r.data.data),

  getProgram: () =>
    api.get<ApiResponse<ProgramResponse>>('/client/program').then(r => r.data.data),

  autoGenerateProgram: (data?: AutoGenerateProgramRequest) =>
    api.post<ApiResponse<ProgramResponse>>('/client/program/auto-generate', data ?? {}).then(r => r.data.data),

  unassignCoach: () =>
    api.delete<ApiResponse<void>>('/client/coaches/unassign').then(r => r.data),
};
