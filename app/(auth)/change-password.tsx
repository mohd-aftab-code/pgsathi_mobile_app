import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Lock, ShieldAlert } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { changeAccountPassword } from '../../src/services/listingService';
import { extractErrorMessage } from '../../src/services/api';
import { useAuthStore } from '../../src/store/authStore';
import { ScreenHeader } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function ChangePasswordScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuthStore();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (newPassword.length < 6) {
      return Alert.alert('Invalid Password', 'New password must be at least 6 characters.');
    }
    if (newPassword !== confirmPassword) {
      return Alert.alert('Mismatch', 'Passwords do not match.');
    }

    setLoading(true);
    try {
      await changeAccountPassword({ currentPassword, newPassword });
      await updateUser({ mustChangePassword: false });
      Alert.alert('Success', 'Password updated successfully.', [
        {
          text: 'Continue',
          onPress: () => {
            if (user?.role === 'OWNER') router.replace('/(owner)');
            else if (user?.role === 'MANAGER') router.replace('/(manager)');
            else if (user?.role === 'PARTNER') router.replace('/(partner)');
            else router.replace('/(tenant)');
          },
        },
      ]);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to change password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <ScreenHeader
        title="Change Password"
        subtitle="Keep your account secure"
        showBack={!user?.mustChangePassword}
      />

      <ScrollView className="flex-1 p-5">
        {user?.mustChangePassword && (
          <View className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 flex-row items-start">
            <ShieldAlert size={20} color={COLORS.warning} />
            <Text className="text-xs text-amber-800 ml-2.5 flex-1 leading-5 font-semibold">
              Your account was created by a partner. For your security, please set a new password before continuing.
            </Text>
          </View>
        )}

        <View className="bg-white rounded-3xl p-5 border border-neutral-200/80" style={SHADOWS.card}>
          <View className="mb-4">
            <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">Current Password</Text>
            <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl px-4 h-12">
              <Lock size={16} color={COLORS.neutral[500]} />
              <TextInput
                secureTextEntry
                value={currentPassword}
                onChangeText={setCurrentPassword}
                className="flex-1 ml-3 text-neutral-900 font-medium"
                placeholder="Enter current password"
                placeholderTextColor={COLORS.neutral[400]}
              />
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">New Password</Text>
            <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl px-4 h-12">
              <Lock size={16} color={COLORS.neutral[500]} />
              <TextInput
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
                className="flex-1 ml-3 text-neutral-900 font-medium"
                placeholder="Minimum 6 characters"
                placeholderTextColor={COLORS.neutral[400]}
              />
            </View>
          </View>

          <View className="mb-6">
            <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">Confirm New Password</Text>
            <View className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-xl px-4 h-12">
              <Lock size={16} color={COLORS.neutral[500]} />
              <TextInput
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                className="flex-1 ml-3 text-neutral-900 font-medium"
                placeholder="Repeat new password"
                placeholderTextColor={COLORS.neutral[400]}
              />
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSave}
            disabled={loading}
            activeOpacity={0.85}
            className={`py-3.5 rounded-xl items-center justify-center ${loading ? 'bg-primary-400' : 'bg-primary-600'}`}
            style={SHADOWS.elevated}
          >
            <Text className="text-white font-bold text-base">
              {loading ? 'Updating...' : 'Update Password'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
