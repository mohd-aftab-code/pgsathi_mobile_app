import { api } from './api';

export interface Listing {
  id: string;
  title: string;
  priceMin: number;
  genderAllowed: 'BOYS' | 'GIRLS' | 'COED';
  address: string;
  city?: { name: string };
  locality?: { name: string };
  photos?: { url: string }[];
}

export const fetchListings = async (limit = 10): Promise<Listing[]> => {
  const response = await api.get(`/listings?limit=${limit}`);
  return response.data.data;
};

export const fetchListingById = async (id: string): Promise<any> => {
  const response = await api.get(`/listings/${id}`);
  return response.data.data;
};

export const fetchOwnerListings = async (): Promise<any[]> => {
  const response = await api.get('/owner/listings');
  return response.data.data;
};

export const fetchOwnerLeads = async (): Promise<any[]> => {
  const response = await api.get('/owner/leads');
  return response.data.data;
};

export const fetchOwnerAnalytics = async (): Promise<any> => {
  const response = await api.get('/owner/analytics');
  return response.data.data;
};

export const fetchManagerTenants = async (): Promise<any[]> => {
  const response = await api.get('/manager/tenants');
  return response.data.data;
};

export const fetchManagerComplaints = async (): Promise<any[]> => {
  const response = await api.get('/manager/complaints');
  return response.data.data;
};

export const fetchListingRooms = async (listingId: string): Promise<any[]> => {
  const response = await api.get(`/rooms?listingId=${listingId}`);
  return response.data.data;
};

