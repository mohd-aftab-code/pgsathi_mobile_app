import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SHADOWS } from '../theme/tokens';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  iconBgClass?: string;
  onPress?: () => void;
}

export function StatCard({
  label,
  value,
  subtext,
  icon,
  iconBgClass = 'bg-primary-50',
  onPress,
}: StatCardProps) {
  const Container: any = onPress ? TouchableOpacity : View;

  return (
    <Container
      onPress={onPress}
      activeOpacity={0.8}
      className="flex-1 bg-white p-4 rounded-2xl border border-neutral-200/80"
      style={SHADOWS.card}
    >
      <View className={`w-10 h-10 rounded-xl items-center justify-center mb-3 ${iconBgClass}`}>
        {icon}
      </View>
      <Text className="text-2xl font-black text-neutral-900 tracking-tight">{value}</Text>
      <Text className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mt-0.5">
        {label}
      </Text>
      {subtext ? (
        <Text className="text-[11px] text-neutral-400 font-medium mt-1">{subtext}</Text>
      ) : null}
    </Container>
  );
}
