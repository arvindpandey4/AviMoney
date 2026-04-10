import api from './api';
import { AuthUser } from '../store/authStore';

interface GoogleAuthResponse {
  token: string;
  user: AuthUser;
}

export const googleAuth = async (idToken: string): Promise<GoogleAuthResponse> => {
  const response = await api.post<GoogleAuthResponse>('/auth/google', { idToken });
  return response.data;
};
