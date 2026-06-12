import api from './api';

export const getContacts = (params) => api.get('/contacts', { params }).then(res => res.data.data || res.data);

export const getContact = (id) => api.get(`/contacts/${id}`).then(res => res.data.data || res.data);

export const createContact = (data) => api.post('/contacts', data).then(res => res.data.data || res.data);

export const updateContact = (id, data) => api.put(`/contacts/${id}`, data).then(res => res.data.data || res.data);

export const deleteContact = (id) => api.delete(`/contacts/${id}`).then(res => res.data.data || res.data);

export const importCSV = (formData) =>
  api.post('/contacts/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(res => res.data.data || res.data);

export const exportCSV = () =>
  api.get('/contacts/export', { responseType: 'blob' });

export const getGroups = () => api.get('/contacts/groups').then(res => res.data.data || res.data);

export const toggleFavorite = (id) => api.patch(`/contacts/${id}/favorite`).then(res => res.data.data || res.data);
