import api from './api';

export const getTemplates = (params) => api.get('/templates', { params }).then(res => res.data.data || res.data);

export const getTemplate = (id) => api.get(`/templates/${id}`).then(res => res.data.data || res.data);

export const createTemplate = (data) => api.post('/templates', data).then(res => res.data.data || res.data);

export const updateTemplate = (id, data) => api.put(`/templates/${id}`, data).then(res => res.data.data || res.data);

export const deleteTemplate = (id) => api.delete(`/templates/${id}`).then(res => res.data.data || res.data);

export const duplicateTemplate = (id) => api.post(`/templates/${id}/duplicate`).then(res => res.data.data || res.data);

export const toggleFavorite = (id) => api.patch(`/templates/${id}/favorite`).then(res => res.data.data || res.data);
