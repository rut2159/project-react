import api from '../api/api';
import type { User } from '../types';

export const getUsers = async (): Promise<User[]> => {
  const response = await api.get<User[]>('/users');
  return response.data;
};

export const updateProfile = async (profileData: {
  name?: string;
  email?: string;
  password?: string;
}): Promise<User> => {
  const response = await api.put<User>('/users/profile', profileData);
  return response.data;
};

export const changeUserRole = async (
  userId: string,
  role: 'manager' | 'teamLead' | 'developer',
  teamLeadId?: string
): Promise<User> => {
  const payload: { role: string; teamLeadId?: string } = { role };
  if (teamLeadId) {
    payload.teamLeadId = teamLeadId;
  }
  const response = await api.put<User>(`/users/${userId}/role`, payload);
  return response.data;
};
