import api from './api';

export const getOverview = () => api.get('/analytics/overview').then(res => res.data.data || res.data);

export const getEmailPerformance = (params) => api.get('/analytics/email-performance', { params }).then(res => res.data.data || res.data);

export const getCampaignPerformance = (params) => api.get('/analytics/campaign-performance', { params }).then(res => res.data.data || res.data);

export const getDailyStats = (params) => api.get('/analytics/daily', { params }).then(res => res.data.data || res.data);

export const getWeeklyStats = (params) => api.get('/analytics/weekly', { params }).then(res => res.data.data || res.data);

export const getMonthlyStats = (params) => api.get('/analytics/monthly', { params }).then(res => res.data.data || res.data);

export const getDashboardStats = () => api.get('/analytics/overview').then(res => res.data.data || res.data);
export const getAnalytics = (period) => api.get('/analytics/overview', { params: { period } }).then(res => res.data.data || res.data);
