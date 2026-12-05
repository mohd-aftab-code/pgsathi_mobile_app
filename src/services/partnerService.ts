import { api } from './api';

export const fetchPartnerDashboard = async () => {
  const response = await api.get('/partner/dashboard');
  return response.data.data;
};

export const fetchPartnerOwners = async () => {
  const response = await api.get('/partner/owners');
  return response.data.data || [];
};

export const createPartnerOwner = async (payload: {
  name: string;
  phone: string;
  email: string;
  city?: string;
}) => {
  const response = await api.post('/partner/owners', payload);
  return response.data;
};

export const fetchPartnerPgs = async (q = '', status = '', page = 1) => {
  const query = new URLSearchParams();
  if (q) query.set('q', q);
  if (status) query.set('status', status);
  query.set('page', String(page));
  const response = await api.get(`/partner/pgs?${query.toString()}`);
  return response.data;
};

export const createPartnerPg = async (payload: Record<string, any>) => {
  const response = await api.post('/partner/pgs', payload);
  return response.data;
};

export const fetchPartnerPgById = async (id: string | number) => {
  const response = await api.get(`/partner/pgs/${id}`);
  return response.data.data;
};

export const updatePartnerPg = async (
  id: string | number,
  payload: { title?: string; description?: string; landmark?: string; areaLocality?: string; genderAllowed?: string }
) => {
  const response = await api.patch(`/partner/pgs/${id}`, payload);
  return response.data;
};

export const fetchPartnerLeads = async (stage = '', q = '') => {
  const query = new URLSearchParams();
  if (stage) query.set('stage', stage);
  if (q) query.set('q', q);
  const response = await api.get(`/partner/leads?${query.toString()}`);
  return response.data;
};

export const createPartnerLead = async (payload: {
  name: string;
  phone: string;
  city?: string;
  pgName?: string;
  notes?: string;
  stage?: string;
}) => {
  const response = await api.post('/partner/leads', payload);
  return response.data;
};

export const updatePartnerLead = async (id: number, payload: { stage?: string; notes?: string }) => {
  const response = await api.patch(`/partner/leads/${id}`, payload);
  return response.data;
};

export const fetchPartnerEarnings = async (status = '', page = 1) => {
  const query = new URLSearchParams();
  if (status) query.set('status', status);
  query.set('page', String(page));
  const response = await api.get(`/partner/earnings?${query.toString()}`);
  return response.data.data;
};

export const fetchPartnerReports = async () => {
  const response = await api.get('/partner/dashboard');
  return response.data.data;
};

export const fetchPartnerLeaderboard = async () => {
  const response = await api.get('/partner/leaderboard');
  return response.data.data;
};

export const fetchPartnerPlans = async () => {
  const response = await api.get('/partner/plans');
  return response.data.data || [];
};

export const fetchPartnerNotifications = async () => {
  const response = await api.get('/partner/notifications');
  return response.data;
};

export const markPartnerNotificationsRead = async (id?: number) => {
  const response = await api.patch('/partner/notifications', id ? { id } : {});
  return response.data;
};

export const fetchPartnerProfile = async () => {
  const response = await api.get('/partner/profile');
  return response.data.data;
};

export const updatePartnerProfile = async (
  section: 'profile' | 'payout' | 'settings' | 'kyc',
  payload: Record<string, any>
) => {
  const response = await api.patch('/partner/profile', { section, ...payload });
  return response.data;
};
