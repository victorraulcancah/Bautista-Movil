import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import apiClient, { TOKEN_KEY } from '@/lib/api-client';

export interface User {
  id: number;
  name: string;
  email: string;
  username: string;
  rol?: string;
  roles: string[];
  permissions: string[];
  perfil?: {
    foto?: string;
    dni?: string;
    telefono?: string;
  };
  institucion?: {
    insti_id: number;
    insti_razon_social: string;
    insti_logo?: string;
  };
}

export interface LoginResponse {
  token: string;
  user: User;
}

const deviceName =
  Platform.OS === 'ios' ? 'iOS App' : Platform.OS === 'android' ? 'Android App' : 'Web App';

export const authService = {
  async login(username: string, password: string): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>('/auth/login', {
      username,
      password,
      device_name: deviceName,
    });
    await SecureStore.setItemAsync(TOKEN_KEY, data.token);
    return data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
  },

  async getToken(): Promise<string | null> {
    return SecureStore.getItemAsync(TOKEN_KEY);
  },

  async getMe(): Promise<User> {
    const { data } = await apiClient.get<{ data: User }>('/auth/me');
    return data.data;
  },
};
