// Shared types for LDG.shop

export type Role = 'CUSTOMER' | 'STORE_OWNER' | 'ADMIN';

export type Condition = 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR' | 'POOR';

export const CONDITION_LABELS: Record<Condition, string> = {
  NEW: 'Novo',
  LIKE_NEW: 'Seminovo',
  GOOD: 'Bom',
  FAIR: 'Aceitável',
  POOR: 'Desgastado',
};

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
}

export interface Store {
  id: string;
  name: string;
  slug: string;
  description?: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  openingHours?: string;
  photoUrl?: string;
  latitude?: number;
  longitude?: number;
  approved: boolean;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  condition: Condition;
  price: number;
  quantity: number;
  coverUrl?: string;
  storeId: string;
}
