import api from './api';

export const authService = {
  login: async (username: string, password: string): Promise<string> => {
    const response = await api.post('/auth/login', { username, password });
    if (response.data.success && response.data.data) {
      return response.data.data.accessToken;
    }
    throw new Error(response.data.message || 'Login failed');
  },
  
  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },
  
  register: async (username: string, password: string, role: string): Promise<void> => {
    const response = await api.post('/auth/register', { username, password, role });
    if (!response.data.success) {
      throw new Error(response.data.message || 'Registration failed');
    }
  }
};
export default authService;
