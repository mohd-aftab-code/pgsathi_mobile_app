import { ViewStyle } from 'react-native';

export const COLORS = {
  canvas: '#f8fafc',
  surface: '#ffffff',
  primary: {
    50: '#f5f3ff',
    100: '#ede9fe',
    200: '#ddd6fe',
    300: '#c4b5fd',
    400: '#a78bfa',
    500: '#8b5cf6',
    600: '#7c3aed',
    700: '#6d28d9',
    800: '#5b21b6',
    900: '#4c1d95',
    950: '#2e1065',
  },
  secondary: '#ea580c',
  accent: '#f97316',
  success: '#16a34a',
  warning: '#d97706',
  error: '#dc2626',
  neutral: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
  },
} as const;

export const GRADIENTS = {
  primary: ['#7c3aed', '#6d28d9', '#5b21b6'] as const,
  heroSoft: ['#f5f3ff', '#ede9fe'] as const,
  darkCard: ['#0f172a', '#1e293b'] as const,
} as const;

export const SHADOWS: Record<'card' | 'elevated' | 'tabBar', ViewStyle> = {
  card: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  elevated: {
    shadowColor: '#6d28d9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 5,
  },
  tabBar: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 8,
  },
};
