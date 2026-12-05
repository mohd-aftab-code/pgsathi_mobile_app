import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SHADOWS } from '../theme/tokens';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View
      className="bg-white rounded-3xl p-8 items-center justify-center border border-neutral-200/70 mt-6"
      style={SHADOWS.card}
    >
      <View className="w-16 h-16 rounded-full bg-primary-50 items-center justify-center mb-4 border border-primary-100">
        {icon}
      </View>
      <Text className="text-lg font-black text-neutral-900 mb-1.5 text-center">{title}</Text>
      <Text className="text-sm text-neutral-500 text-center leading-5 mb-4">{description}</Text>
      {actionLabel && onAction ? (
        <TouchableOpacity
          onPress={onAction}
          activeOpacity={0.85}
          className="bg-primary-600 px-6 py-3 rounded-xl"
        >
          <Text className="text-white font-bold text-sm">{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
