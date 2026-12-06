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
    <View className="px-4 pt-2.5 pb-2.5 flex-row items-center justify-between bg-white border-b border-neutral-100">
      <View className="flex-row items-center flex-1 pr-2">
        {showBack && (
          <TouchableOpacity
            onPress={onBack ?? (() => router.back())}
            className="w-8 h-8 rounded-full bg-neutral-100 items-center justify-center mr-2.5"
            activeOpacity={0.7}
          >
            <ArrowLeft size={18} color={COLORS.neutral[900]} />
          </TouchableOpacity>
        )}
        <View className="flex-1">
          <Text className="text-[17px] font-black text-neutral-900 tracking-tight" numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text className="text-[11px] font-medium text-neutral-500" numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {rightSlot}
    </View>
  );
}
