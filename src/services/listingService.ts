import { Platform } from 'react-native';
import { api } from './api';

export interface Listing {
  id: number | string;
  title: string;
  priceMin: number;
  priceMax?: number;
  genderAllowed: 'BOYS' | 'GIRLS' | 'COED';
  address: string;
  landmark?: string;
  pincode?: string;
  description?: string;
  securityDeposit?: number;
  foodIncluded?: boolean;
  isFeatured?: boolean;
  isVerified?: boolean;
  roomTypes?: string[];
  totalViews?: number;
  city?: { id?: number; name: string; slug?: string };
  locality?: { id?: number; name: string; slug?: string };
  photos?: { id?: number; url: string }[];
  amenities?: { amenity: { id: number; name: string; slug: string } }[];
}

export interface ListingQueryParams {
  limit?: number;
  city?: string;
  gender?: string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  foodIncluded?: boolean;
  sort?: 'featured' | 'price_asc' | 'price_desc' | 'newest';
}

export const fetchHomeOverview = async (): Promise<{
  stats: { pgCount: number; cityCount: number; tenantCount: number; ownerCount: number };
  topCities: { id: number; name: string; slug: string; state: string; image: string; pgCount: number; localityCount: number }[];
}> => {
  const response = await api.get('/home');
  return response.data.data;
};

export const fetchListings = async (params: number | ListingQueryParams = 15): Promise<Listing[]> => {
  const opts: ListingQueryParams = typeof params === 'number' ? { limit: params } : params;
  const query = new URLSearchParams();
  if (opts.limit) query.set('limit', String(opts.limit));
  if (opts.city) query.set('city', opts.city);
  if (opts.gender) query.set('gender', opts.gender);
  if (opts.q) query.set('q', opts.q);
  if (opts.minPrice !== undefined) query.set('minPrice', String(opts.minPrice));
  if (opts.maxPrice !== undefined) query.set('maxPrice', String(opts.maxPrice));
  if (opts.foodIncluded) query.set('foodIncluded', 'true');
  if (opts.sort) query.set('sort', opts.sort);
  const response = await api.get(`/listings?${query.toString()}`);
  return response.data.data;
};

export const fetchCities = async (): Promise<any[]> => {
  const response = await api.get('/cities?localities=true');
  return response.data.data || [];
};

export const fetchListingById = async (id: string): Promise<any> => {
  const response = await api.get(`/listings/${id}`);
  return response.data.data;
};

export const toggleSaveListing = async (id: string | number): Promise<{ saved: boolean }> => {
  const response = await api.post(`/listings/${id}/save`);
  return response.data;
};

export const submitListingLead = async (payload: {
  listingId: number;
  name: string;
  phone: string;
  message?: string;
  moveInDate?: string;
  roomName?: string;
  bedName?: string;
  monthlyRent?: number;
}) => {
  const response = await api.post('/leads', { ...payload, source: 'APP' });
  return response.data;
};

export const bookListingVisit = async (payload: {
  listingId: number;
  name: string;
  phone: string;
  visitDate: string;
}) => {
  const response = await api.post('/visits', payload);
  return response.data;
};

export const submitListingReview = async (listingId: string | number, payload: { rating: number; comment?: string }) => {
  const response = await api.post(`/listings/${listingId}/reviews`, payload);
  return response.data;
};

// ── Tenant Portal APIs ────────────────────────────────────────────────────────
export const fetchTenantDashboard = async () => {
  const response = await api.get('/tenant/dashboard');
  return response.data.data;
};

export const fetchTenantBookings = async () => {
  const response = await api.get('/tenant/bookings');
  return response.data.data;
};

export const fetchTenantRent = async () => {
  const response = await api.get('/tenant/rent');
  return response.data.data;
};

export const fetchTenantSaved = async () => {
  const response = await api.get('/tenant/saved');
  return response.data.data;
};

export const fetchTenantComplaints = async () => {
  const response = await api.get('/tenant/complaints');
  return response.data.data;
};

export const submitTenantComplaint = async (payload: { title: string; description?: string; category: string }) => {
  const response = await api.post('/tenant/complaints', payload);
  return response.data;
};

export const activateTenantPartner = async () => {
  const response = await api.post('/tenant/partner-activate');
  return response.data;
};

// ── Account & Notifications ───────────────────────────────────────────────────
export const fetchNotifications = async (limit = 30) => {
  const response = await api.get(`/notifications?limit=${limit}`);
  return response.data;
};

export const markNotificationRead = async (id?: number) => {
  const response = await api.patch('/notifications', id ? { id } : {});
  return response.data;
};

export const uploadProfilePhoto = async (asset: {
  uri: string;
  mimeType?: string | null;
  fileName?: string | null;
}): Promise<{ url: string; publicId?: string }> => {
  const rawName = asset.fileName || asset.uri.split('/').pop() || `avatar-${Date.now()}.jpg`;
  const cleanName = rawName.split('?')[0];
  const extMatch = /\.(\w+)$/i.exec(cleanName);
  const ext = extMatch?.[1]?.toLowerCase();
  const normalizedMime = asset.mimeType?.toLowerCase();
  const mimeType =
    normalizedMime && ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(normalizedMime)
      ? normalizedMime === 'image/jpg'
        ? 'image/jpeg'
        : normalizedMime
      : ext === 'png'
      ? 'image/png'
      : ext === 'webp'
      ? 'image/webp'
      : 'image/jpeg';

  const safeExt = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
  const fileName = extMatch ? cleanName : `avatar-${Date.now()}.${safeExt}`;

  const formData = new FormData();
  if (Platform.OS === 'web') {
    const fileRes = await fetch(asset.uri);
    const blob = await fileRes.blob();
    formData.append('file', blob, fileName);
  } else {
    formData.append('file', {
      uri: asset.uri,
      name: fileName,
      type: mimeType,
    } as any);
  }

  const response = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  if (!response.data?.url) {
    throw new Error(response.data?.message || 'Failed to upload profile photo.');
  }
  return { url: response.data.url, publicId: response.data.publicId };
};

export const updateAccountProfile = async (payload: {
  name?: string;
  email?: string;
  whatsappNumber?: string;
  whatsappOptIn?: boolean;
  avatar?: string | null;
}) => {
  const response = await api.patch('/account/profile', payload);
  return response.data;
};

export const changeAccountPassword = async (payload: { currentPassword?: string; newPassword: string }) => {
  const response = await api.post('/account/change-password', payload);
  return response.data;
};

export const fetchAccountReferral = async () => {
  const response = await api.get('/account/referral');
  return response.data.data;
};

// Re-export owner/manager helpers so existing imports continue working seamlessly
export {
  fetchOwnerListings,
  fetchOwnerLeads,
  fetchOwnerAnalytics,
  fetchManagerTenants,
  fetchManagerComplaints,
  fetchListingRooms,
} from './ownerService';
