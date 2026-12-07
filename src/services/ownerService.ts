import { api } from './api';

// ── Owner APIs ────────────────────────────────────────────────────────────────
export const fetchOwnerListings = async (): Promise<any[]> => {
  const response = await api.get('/owner/listings');
  return response.data.data || [];
};

export const fetchOwnerLeads = async (): Promise<any[]> => {
  const response = await api.get('/owner/leads');
  return response.data.data || [];
};

export const unlockOwnerLead = async (leadId: number) => {
  const response = await api.post('/owner/leads/unlock', { leadId });
  return response.data;
};

export const updateLeadPipeline = async (
  leadId: number,
  payload: { status?: string; notes?: string; isRead?: boolean }
) => {
  const response = await api.patch(`/manage/leads/${leadId}`, payload);
  return response.data;
};

export const fetchOwnerAnalytics = async (listingId?: number | string): Promise<any> => {
  const qs = listingId ? `?listingId=${listingId}` : '';
  const response = await api.get(`/owner/analytics${qs}`);
  return response.data.data;
};

export const fetchOwnerReviews = async (): Promise<any[]> => {
  const response = await api.get('/owner/reviews');
  return response.data.data || [];
};

export const moderateOwnerReview = async (reviewId: number, action: 'APPROVE' | 'REJECT') => {
  const response = await api.patch('/owner/reviews', { reviewId, action });
  return response.data;
};

export const fetchOwnerSubscription = async () => {
  const response = await api.get('/owner/subscription');
  return response.data.data;
};

export const createSubscriptionOrder = async (payload: {
  planId: string;
  billingCycle: 'MONTHLY' | 'QUARTERLY' | 'HALF_YEARLY' | 'YEARLY';
}) => {
  const response = await api.post('/payment/cashfree/create-order', payload);
  return response.data;
};

export const verifySubscriptionOrder = async (payload: {
  orderId: string;
  planId?: string;
  billingCycle?: string;
}) => {
  const response = await api.post('/payment/cashfree/verify', payload);
  return response.data;
};

export const activateFreePlan = async (payload: { planId: string; billingCycle?: string }) => {
  const response = await api.post('/subscription', payload);
  return response.data;
};

export const createListing = async (payload: any) => {
  const response = await api.post('/listings', payload);
  return response.data;
};

export const updateListing = async (id: string | number, payload: any) => {
  const response = await api.patch(`/listings/${id}`, payload);
  return response.data;
};

export const lookupPincode = async (pincode: string) => {
  const clean = pincode.replace(/\D/g, '').slice(0, 6);
  const response = await api.get(`/geo/pincode?pin=${clean}`);
  const d = response.data || {};
  return {
    ...d,
    cityName: d.cityName || d.city || '',
    stateName: d.stateName || d.state || '',
    areas: Array.isArray(d.areas) ? d.areas : [],
  };
};

export const geocodeListingAddress = async (payload: {
  address?: string;
  area?: string;
  city?: string;
  state?: string;
  pincode?: string;
}) => {
  const response = await api.post('/geo/geocode', payload);
  return response.data;
};

export const fetchVerificationWallet = async () => {
  const response = await api.get('/verification/wallet');
  return response.data;
};

export const createVerificationOrder = async (payload: any) => {
  const response = await api.post('/verification/order', payload);
  return response.data;
};

export const cancelVerificationRequest = async (requestId: number, reason = 'Cancelled by PG Owner') => {
  const response = await api.post('/verification/cancel', { requestId, reason });
  return response.data;
};

// ── Manager / Scoped Manage APIs ──────────────────────────────────────────────
export const fetchManagerListings = async (): Promise<any[]> => {
  const response = await api.get('/manager/listings');
  return response.data.data || [];
};

export const fetchManagerListingById = async (id: string) => {
  const response = await api.get(`/manager/listings/${id}`);
  return response.data.data;
};

export const fetchManagerLeads = async (listingId?: string) => {
  const qs = listingId ? `?listingId=${listingId}` : '';
  const response = await api.get(`/manager/leads${qs}`);
  return response.data.data || [];
};

export const fetchManagerTenants = async (listingId?: string): Promise<any[]> => {
  const qs = listingId ? `?listingId=${listingId}` : '';
  const response = await api.get(`/manager/tenants${qs}`);
  return response.data.data || [];
};

export const fetchManagerComplaints = async (listingId?: string): Promise<any[]> => {
  const qs = listingId ? `?listingId=${listingId}` : '';
  const response = await api.get(`/manager/complaints${qs}`);
  return response.data.data || [];
};

export const updateComplaintStatus = async (
  id: number | string,
  payload: { status?: string; priority?: string }
) => {
  const response = await api.patch(`/manage/complaints/${id}`, payload);
  return response.data;
};

export const fetchListingRooms = async (listingId: string): Promise<any[]> => {
  const response = await api.get(`/rooms?listingId=${listingId}`);
  return response.data.data || [];
};

export const fetchRoomBeds = async (roomId: string) => {
  const response = await api.get(`/beds?roomId=${roomId}`);
  return response.data;
};

export const fetchRoomDetails = async (roomId: string) => {
  const response = await api.get(`/manage/rooms/${roomId}`);
  return response.data.data;
};

export const createManageRoom = async (payload: {
  listingId: number;
  name: string;
  type: string;
  floor?: string;
  price: number;
  bedsCount: number;
}) => {
  const response = await api.post('/manage/rooms', payload);
  return response.data;
};

export const deleteManageRoom = async (roomId: number | string) => {
  const response = await api.delete(`/manage/rooms/${roomId}`);
  return response.data;
};

export const updateManageRoom = async (
  roomId: number | string,
  payload: {
    name?: string;
    type?: string;
    floor?: string | null;
    price?: number;
    action?: 'ADD_BED' | 'DELETE_BED';
    bedName?: string;
    bedId?: number;
  }
) => {
  const response = await api.patch(`/manage/rooms/${roomId}`, payload);
  return response.data;
};

export const toggleBedOccupied = async (bedId: number, isOccupied: boolean) => {
  const response = await api.patch('/inventory/beds', { bedId, isOccupied });
  return response.data;
};

export const createManageTenant = async (payload: any) => {
  const response = await api.post('/manage/tenants', payload);
  return response.data;
};

export const updateManageTenant = async (tenantId: number | string, payload: any) => {
  const response = await api.patch(`/manage/tenants/${tenantId}`, payload);
  return response.data;
};

export const fetchManageTenantDetail = async (tenantId: number | string) => {
  const response = await api.get(`/manage/tenants/${tenantId}`);
  return response.data.data;
};

export const uploadManageTenantDocument = async (
  tenantId: number | string,
  payload: { type: string; fileName: string; url: string; publicId?: string; mimeType?: string }
) => {
  const response = await api.post(`/manage/tenants/${tenantId}/documents`, payload);
  return response.data;
};

export const fetchManageBills = async (listingId?: string, month?: string) => {
  const query = new URLSearchParams();
  if (listingId) query.set('listingId', listingId);
  if (month) query.set('month', month);
  const response = await api.get(`/manage/billing?${query.toString()}`);
  return response.data.data || [];
};

export const generateMonthlyBills = async (payload: { month?: string; listingId?: number }) => {
  const response = await api.post('/manage/billing/generate', payload);
  return response.data;
};

export const fetchManagePayments = async (listingId?: string) => {
  const qs = listingId ? `?listingId=${listingId}` : '';
  const response = await api.get(`/manage/payments${qs}`);
  return response.data.data || [];
};

export const recordManagePayment = async (payload: {
  tenantId: number;
  amount: number;
  type: string;
  mode: string;
  forMonth?: string;
  rentBillId?: number;
  note?: string;
}) => {
  const response = await api.post('/manage/payments', payload);
  return response.data;
};

export const voidManagePayment = async (paymentId: number) => {
  const response = await api.patch(`/manage/payments/${paymentId}`);
  return response.data;
};

export const fetchManageExpenses = async (listingId?: string) => {
  const qs = listingId ? `?listingId=${listingId}` : '';
  const response = await api.get(`/manage/expenses${qs}`);
  return response.data;
};

export const createManageExpense = async (payload: {
  listingId?: number;
  title: string;
  amount: number;
  category: string;
  note?: string;
}) => {
  const response = await api.post('/manage/expenses', payload);
  return response.data;
};

export const fetchManageMess = async (listingId: string) => {
  const response = await api.get(`/manage/mess?listingId=${listingId}`);
  return response.data.data || [];
};

export const updateManageMess = async (listingId: number, days: any[]) => {
  const response = await api.put('/manage/mess', { listingId, days });
  return response.data;
};

export const fetchManageAnnouncements = async (listingId?: string) => {
  const qs = listingId ? `?listingId=${listingId}` : '';
  const response = await api.get(`/manage/announcements${qs}`);
  return response.data.data || [];
};

export const createManageAnnouncement = async (payload: {
  listingId?: number;
  title: string;
  message: string;
}) => {
  const response = await api.post('/manage/announcements', payload);
  return response.data;
};

export const deleteManageAnnouncement = async (id: number) => {
  const response = await api.delete(`/manage/announcements?id=${id}`);
  return response.data;
};

export const fetchManageStaff = async (listingId?: string) => {
  const qs = listingId ? `?listingId=${listingId}` : '';
  const response = await api.get(`/manage/staff${qs}`);
  return response.data;
};

export const createManageStaff = async (payload: any) => {
  const response = await api.post('/manage/staff', payload);
  return response.data;
};

export const payoutManageStaff = async (staffId: number, payload: { amount: number; forMonth: string; mode: string }) => {
  const response = await api.post(`/manage/staff/${staffId}/payout`, payload);
  return response.data;
};

export const fetchManageReminders = async (month?: string, listingId?: string) => {
  const query = new URLSearchParams();
  if (month) query.set('month', month);
  if (listingId) query.set('listingId', listingId);
  const qs = query.toString() ? `?${query.toString()}` : '';
  const response = await api.get(`/manage/reminders${qs}`);
  return response.data;
};

export const sendManageRentReminderPush = async (payload: { month?: string; listingId?: string; tenantId?: number }) => {
  const response = await api.post('/manage/reminders', payload);
  return response.data;
};

export const fetchManageReports = async (months = 6, listingId?: string) => {
  const query = new URLSearchParams({ months: String(months) });
  if (listingId) query.set('listingId', listingId);
  const response = await api.get(`/manage/reports?${query.toString()}`);
  return response.data.data;
};

export const uploadPgPhoto = async (uri: string): Promise<{ url: string; publicId: string }> => {
  const fileName = uri.split('/').pop() || `pg-${Date.now()}.jpg`;
  const match = /\.(\w+)$/.exec(fileName.toLowerCase());
  const ext = match?.[1];
  const type = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';

  const formData = new FormData();
  formData.append('file', {
    uri,
    name: fileName,
    type,
  } as any);

  const response = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return { url: response.data.url, publicId: response.data.publicId };
};

export const fetchManageDocuments = async (listingId?: string) => {
  const qs = listingId ? `?listingId=${listingId}` : '';
  const response = await api.get(`/manage/documents${qs}`);
  return response.data.data || [];
};

export const fetchManageAudit = async (page = 1) => {
  const response = await api.get(`/manage/audit?page=${page}`);
  return response.data;
};

export const lookupRegisteredTenant = async (phone: string) => {
  const response = await api.get(`/manage/tenants/lookup?phone=${encodeURIComponent(phone)}`);
  return response.data;
};

export const bulkImportTenants = async (
  listingId: number,
  rows: Array<{ name: string; phone: string; email?: string; monthlyRent?: number }>
) => {
  const response = await api.post('/manage/tenants/import', { listingId, rows });
  return response.data;
};

export const createTenantAgreement = async (
  tenantId: number | string,
  payload: {
    startDate?: string;
    endDate?: string;
    monthlyRent?: number;
    deposit?: number;
    noticeDays?: number;
    terms?: string;
    markSigned?: boolean;
  }
) => {
  const response = await api.post(`/manage/tenants/${tenantId}/agreements`, payload);
  return response.data;
};

export const updateTenantAgreement = async (
  tenantId: number | string,
  payload: { agreementId: number; status: 'DRAFT' | 'SIGNED' | 'EXPIRED' }
) => {
  const response = await api.patch(`/manage/tenants/${tenantId}/agreements`, payload);
  return response.data;
};

export const deleteTenantAgreement = async (tenantId: number | string, agreementId: number) => {
  const response = await api.delete(`/manage/tenants/${tenantId}/agreements?agreementId=${agreementId}`);
  return response.data;
};

export const updateManageBill = async (
  billId: number | string,
  payload: { rentAmount?: number; electricity?: number; otherAmount?: number; lateFee?: number; note?: string }
) => {
  const response = await api.patch(`/manage/billing/${billId}`, payload);
  return response.data;
};

export const deleteManageExpense = async (expenseId: number | string) => {
  const response = await api.delete(`/manage/expenses/${expenseId}`);
  return response.data;
};

export const updateManageStaff = async (
  staffId: number | string,
  payload: { name?: string; role?: string; phone?: string; salary?: number; password?: string; loginEmail?: string; listingIds?: number[]; active?: boolean }
) => {
  const response = await api.patch(`/manage/staff/${staffId}`, payload);
  return response.data;
};

export const deleteManageStaff = async (staffId: number | string) => {
  const response = await api.delete(`/manage/staff/${staffId}`);
  return response.data;
};

export const createManageComplaint = async (payload: {
  listingId: number;
  tenantId?: number;
  title: string;
  description?: string;
  category?: string;
  priority?: string;
}) => {
  const response = await api.post('/manage/complaints', payload);
  return response.data;
};

export const updateAccountPreferences = async (payload: {
  messMenuEnabled?: boolean;
  expensesEnabled?: boolean;
}) => {
  const response = await api.patch('/account/preferences', payload);
  return response.data;
};
