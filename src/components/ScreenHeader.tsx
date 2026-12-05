import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { COLORS } from '../theme/tokens';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}

export function ScreenHeader({
  title,
  subtitle,
  showBack = true,
  onBack,
  rightSlot,
}: ScreenHeaderProps) {
  const router = useRouter();

  return (
    <View className="px-5 pt-4 pb-3.5 flex-row items-center justify-between bg-white border-b border-neutral-200">
      <View className="flex-row items-center flex-1 pr-3">
        {showBack && (
          <TouchableOpacity
            onPress={onBack ?? (() => router.back())}
            className="w-9 h-9 rounded-full bg-neutral-100 items-center justify-center mr-3"
            activeOpacity={0.7}
          >
            <ArrowLeft size={20} color={COLORS.neutral[900]} />
          </TouchableOpacity>
        )}
        <View className="flex-1">
          <Text className="text-xl font-black text-neutral-900 tracking-tight" numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text className="text-xs font-medium text-neutral-500 mt-0.5" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {rightSlot}
    </View>
  );
}
