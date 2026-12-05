import React from 'react';
import { View, Text } from 'react-native';

type Tone = 'success' | 'warning' | 'error' | 'info' | 'primary' | 'neutral';

const TONE_MAP: Record<Tone, { bg: string; text: string; border: string }> = {
  success: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  warning: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  error: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  info: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  primary: { bg: 'bg-primary-50', text: 'text-primary-700', border: 'border-primary-200' },
  neutral: { bg: 'bg-neutral-100', text: 'text-neutral-700', border: 'border-neutral-200' },
};

const AUTO_TONE: Record<string, Tone> = {
  ACTIVE: 'success',
  PAID: 'success',
  APPROVED: 'success',
  RESOLVED: 'success',
  VERIFIED: 'success',
  COMPLETED: 'success',
  WON: 'success',
  CONVERTED: 'success',
  PENDING: 'warning',
  IN_PROGRESS: 'warning',
  PARTIAL: 'warning',
  ON_HOLD: 'warning',
  NOTICE: 'warning',
  OPEN: 'error',
  DUE: 'error',
  REJECTED: 'error',
  SUSPENDED: 'error',
  LOST: 'error',
  BOYS: 'info',
  GIRLS: 'primary',
  COED: 'primary',
};

interface StatusBadgeProps {
  label: string;
  tone?: Tone;
}

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  const key = label.toUpperCase().replace(/\s+/g, '_');
  const resolved = tone ?? AUTO_TONE[key] ?? 'neutral';
  const style = TONE_MAP[resolved];

  return (
    <View className={`px-2.5 py-1 rounded-full border ${style.bg} ${style.border}`}>
      <Text className={`text-[10px] font-bold uppercase tracking-wider ${style.text}`}>
        {label}
      </Text>
    </View>
  );
}
