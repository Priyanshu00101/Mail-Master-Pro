import api from './api';

export const getCampaigns = (params) => api.get('/campaigns', { params }).then(res => res.data.data || res.data);

export const getCampaign = (id) => api.get(`/campaigns/${id}`).then(res => res.data.data || res.data);

export const createCampaign = (data) => api.post('/campaigns', data).then(res => res.data.data || res.data);

export const updateCampaign = (id, data) => api.put(`/campaigns/${id}`, data).then(res => res.data.data || res.data);

export const deleteCampaign = (id) => api.delete(`/campaigns/${id}`).then(res => res.data.data || res.data);

export const scheduleCampaign = (id, data) => api.post(`/campaigns/${id}/schedule`, data).then(res => res.data.data || res.data);

export const pauseCampaign = (id) => api.post(`/campaigns/${id}/pause`).then(res => res.data.data || res.data);

export const resumeCampaign = (id) => api.post(`/campaigns/${id}/resume`).then(res => res.data.data || res.data);

export const completeCampaign = (id) => api.post(`/campaigns/${id}/complete`).then(res => res.data.data || res.data);
