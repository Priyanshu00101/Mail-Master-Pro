import api from './api';

export const getEmails = (params) => api.get('/emails', { params }).then(res => res.data.data || res.data);

export const getEmail = (id) => api.get(`/emails/${id}`).then(res => res.data.data || res.data);

export const createEmail = (data) => api.post('/emails', data).then(res => res.data.data || res.data);

export const updateEmail = (id, data) => api.put(`/emails/${id}`, data).then(res => res.data.data || res.data);

export const deleteEmail = (id) => api.delete(`/emails/${id}`).then(res => res.data.data || res.data);

export const sendEmail = (id) => api.post(`/emails/${id}/send`).then(res => res.data.data || res.data);
