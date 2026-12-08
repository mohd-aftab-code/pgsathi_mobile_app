import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Building2, BedDouble, ArrowRight, Check, ShieldCheck, Handshake } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { BrandLogo } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

type SelectedRole = 'OWNER' | 'TENANT';

export default function WelcomeRoleScreen() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<SelectedRole>('TENANT');

  const handleSelectRole = (role: SelectedRole) => {
    Haptics.selectionAsync();
    setSelectedRole(role);
  };

  const handleContinue = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (selectedRole === 'TENANT') {
      // Tenants can browse and search PGs directly without forced login
      router.replace('/(tenant)');
    } else {
      // PG Owners go directly to Owner Login (with 1-tap option to Register if new)
      router.push('/(auth)/login?role=OWNER');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 22,
          paddingVertical: 24,
          justifyContent: 'space-between',
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Brand + Welcome Header */}
        <View className="items-center mt-4 mb-6">
          <View
            className="w-20 h-20 rounded-3xl bg-white border border-primary-100 items-center justify-center mb-5"
            style={SHADOWS.elevated}
          >
            <BrandLogo variant="icon" width={54} height={54} />
          </View>
          <Text className="text-[28px] font-black text-neutral-900 tracking-tight text-center">
            Welcome to PGSathi
          </Text>
          <Text className="text-sm text-neutral-500 font-medium text-center mt-1.5 px-4">
            Choose how you would like to continue today
          </Text>
        </View>

        {/* Role Picker Cards */}
        <View className="my-auto">
          <Text className="text-xs font-extrabold uppercase tracking-wider text-neutral-500 mb-3 px-1">
            I am a
          </Text>

          <View className="flex-row gap-3 mb-5">
            {/* PG Owner Card */}
            <TouchableOpacity
              onPress={() => handleSelectRole('OWNER')}
              activeOpacity={0.85}
              className={`flex-1 rounded-3xl p-4 border-2 bg-white ${
                selectedRole === 'OWNER' ? 'border-primary-600' : 'border-neutral-200/80'
              }`}
              style={selectedRole === 'OWNER' ? SHADOWS.elevated : SHADOWS.card}
            >
              <View className="flex-row items-start justify-between mb-4">
                <View
                  className={`w-11 h-11 rounded-2xl items-center justify-center ${
                    selectedRole === 'OWNER' ? 'bg-primary-600' : 'bg-neutral-100'
                  }`}
                >
                  <Building2
                    size={21}
                    color={selectedRole === 'OWNER' ? '#ffffff' : COLORS.neutral[600]}
                  />
                </View>
                <View
                  className={`w-6 h-6 rounded-full items-center justify-center border ${
                    selectedRole === 'OWNER'
                      ? 'bg-primary-600 border-primary-600'
                      : 'border-neutral-300 bg-white'
                  }`}
                >
                  {selectedRole === 'OWNER' && <Check size={13} color="#ffffff" strokeWidth={3} />}
                </View>
              </View>

              <Text
                className={`text-base font-black mb-1 ${
                  selectedRole === 'OWNER' ? 'text-primary-700' : 'text-neutral-900'
                }`}
              >
                PG Owner
              </Text>
              <Text className="text-xs text-neutral-500 font-medium leading-4">
                List PGs, track beds, rent &amp; enquiries
              </Text>
            </TouchableOpacity>

            {/* Tenants Card */}
            <TouchableOpacity
              onPress={() => handleSelectRole('TENANT')}
              activeOpacity={0.85}
              className={`flex-1 rounded-3xl p-4 border-2 bg-white ${
                selectedRole === 'TENANT' ? 'border-primary-600' : 'border-neutral-200/80'
              }`}
              style={selectedRole === 'TENANT' ? SHADOWS.elevated : SHADOWS.card}
            >
              <View className="flex-row items-start justify-between mb-4">
                <View
                  className={`w-11 h-11 rounded-2xl items-center justify-center ${
                    selectedRole === 'TENANT' ? 'bg-primary-600' : 'bg-neutral-100'
                  }`}
                >
                  <BedDouble
                    size={21}
                    color={selectedRole === 'TENANT' ? '#ffffff' : COLORS.neutral[600]}
                  />
                </View>
                <View
                  className={`w-6 h-6 rounded-full items-center justify-center border ${
                    selectedRole === 'TENANT'
                      ? 'bg-primary-600 border-primary-600'
                      : 'border-neutral-300 bg-white'
                  }`}
                >
                  {selectedRole === 'TENANT' && <Check size={13} color="#ffffff" strokeWidth={3} />}
                </View>
              </View>

              <Text
                className={`text-base font-black mb-1 ${
                  selectedRole === 'TENANT' ? 'text-primary-700' : 'text-neutral-900'
                }`}
              >
                Tenants
              </Text>
              <Text className="text-xs text-neutral-500 font-medium leading-4">
                Search verified PGs, rooms &amp; rent
              </Text>
            </TouchableOpacity>
          </View>

          {/* Info Note */}
          <View className="bg-primary-50 border border-primary-100 rounded-2xl px-4 py-3 mb-5 flex-row items-center">
            <ShieldCheck size={17} color={COLORS.primary[700]} />
            <Text className="text-xs font-semibold text-primary-800 ml-2.5 flex-1 leading-4">
              {selectedRole === 'TENANT'
                ? 'Explore PGs, rooms & rent freely. Sign up only when you contact an owner.'
                : 'Sign in to open your PG Owner Dashboard, or register for a 15-day free trial.'}
            </Text>
          </View>

          {/* Primary Action Button */}
          <TouchableOpacity
            onPress={handleContinue}
            activeOpacity={0.85}
            className="w-full bg-primary-600 py-4 rounded-2xl flex-row items-center justify-center gap-2"
            style={SHADOWS.elevated}
          >
            <Text className="text-white font-black text-base">
              {selectedRole === 'TENANT' ? 'Explore PGs as Tenant' : 'Continue as PG Owner'}
            </Text>
            <ArrowRight size={18} color="#ffffff" />
          </TouchableOpacity>

          {selectedRole === 'OWNER' && (
            <TouchableOpacity
              onPress={() => router.push('/(auth)/register?role=OWNER')}
              className="mt-3.5 py-3 rounded-2xl bg-white border border-primary-200 items-center justify-center"
            >
              <Text className="text-primary-700 font-bold text-sm">
                New PG Owner? Create Account (15-Day Free Trial)
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Secondary Roles Footer */}
        <View className="mt-8 pt-4 border-t border-neutral-200/70">
          <Text className="text-[11px] font-bold text-neutral-400 text-center uppercase tracking-wider mb-3">
            Other Accounts
          </Text>
          <View className="flex-row justify-center gap-3">
            <TouchableOpacity
              onPress={() => router.push('/(auth)/login?role=MANAGER')}
              className="px-4 py-2 rounded-xl bg-white border border-neutral-200"
            >
              <Text className="text-xs font-bold text-neutral-700">PG Manager</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/(auth)/login?role=PARTNER')}
              className="px-4 py-2 rounded-xl bg-white border border-neutral-200 flex-row items-center gap-1"
            >
              <Handshake size={13} color={COLORS.primary[700]} />
              <Text className="text-xs font-bold text-neutral-700">Partner Login</Text>
            </TouchableOpacity>
            {selectedRole === 'TENANT' && (
              <TouchableOpacity
                onPress={() => router.push('/(auth)/login?role=TENANT')}
                className="px-4 py-2 rounded-xl bg-primary-50 border border-primary-200"
              >
                <Text className="text-xs font-bold text-primary-700">Tenant Login</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
