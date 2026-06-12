import api from './api';

export const login = (credentials) => api.post('/auth/login', credentials);

export const register = (data) => api.post('/auth/register', data);

export const getProfile = () => api.get('/auth/profile');

export const updateProfile = (data) => api.put('/auth/profile', data);

export const uploadAvatar = (formData) =>
  api.post('/auth/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
