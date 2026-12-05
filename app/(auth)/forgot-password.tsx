import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Phone, ArrowRight, ShieldCheck, AlertTriangle, Lock, KeyRound } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { api, extractErrorMessage } from '../../src/services/api';
import { ScreenHeader } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'send' | 'verify' | 'done'>('send');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async () => {
    if (phone.length !== 10) return setError('Please enter a valid 10-digit phone number');
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password/send-otp', { phone });
      if (res.data.success) {
        setStep('verify');
      }
    } catch (err: any) {
      setError(extractErrorMessage(err, 'Failed to send OTP'));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (otp.length !== 6) return setError('Please enter the 6-digit OTP');
    if (newPassword.length < 6) return setError('New password must be at least 6 characters');
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password/reset', {
        phone,
        otp,
        newPassword,
      });
      if (res.data.success) {
        setStep('done');
      }
    } catch (err: any) {
      setError(extractErrorMessage(err, 'Failed to reset password'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <ScreenHeader title="Reset Password" subtitle="Recover access via OTP" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20 }}>
          <View className="bg-white rounded-3xl p-6 border border-neutral-200/80" style={SHADOWS.card}>
            <Text className="text-sm text-neutral-500 leading-5 mb-5">
              {step === 'send'
                ? 'Enter the phone number associated with your account. We will send you an OTP.'
                : step === 'verify'
                ? `Enter the 6-digit OTP sent to +91 ${phone} and set your new password.`
                : 'Your password has been updated successfully.'}
            </Text>

            {error ? (
              <View className="flex-row items-start bg-red-50 border border-red-200 p-3.5 rounded-xl mb-5">
                <AlertTriangle size={16} color={COLORS.error} />
                <Text className="text-sm font-medium text-red-700 ml-2 flex-1">{error}</Text>
              </View>
            ) : null}

            {step === 'done' ? (
              <View className="items-center py-4">
                <View className="w-20 h-20 bg-green-50 rounded-full items-center justify-center mb-5 border border-green-100">
                  <ShieldCheck size={40} color={COLORS.success} />
                </View>
                <Text className="text-xl font-black text-neutral-900 mb-2 text-center">Password Updated</Text>
                <Text className="text-neutral-500 text-center mb-7 leading-5">
                  You can now log in using your new password.
                </Text>
                <TouchableOpacity
                  onPress={() => router.replace('/(auth)/login')}
                  activeOpacity={0.85}
                  className="w-full py-3.5 bg-primary-600 rounded-xl flex-row items-center justify-center"
                  style={SHADOWS.elevated}
                >
                  <Text className="text-white font-bold text-base">Back to Login</Text>
                </TouchableOpacity>
              </View>
            ) : step === 'send' ? (
              <View>
                <View className="mb-5">
                  <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">Phone Number</Text>
                  <View className="relative justify-center">
                    <View className="absolute left-4 z-10 flex-row items-center border-r border-neutral-300 pr-2">
                      <Phone size={15} color={COLORS.neutral[400]} />
                      <Text className="text-neutral-500 text-sm font-semibold ml-1">+91</Text>
                    </View>
                    <TextInput
                      keyboardType="numeric"
                      maxLength={10}
                      value={phone}
                      onChangeText={(t) => setPhone(t.replace(/\D/g, ''))}
                      className="w-full h-12 pl-[84px] pr-4 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                      placeholder="Enter 10-digit number"
                      placeholderTextColor={COLORS.neutral[400]}
                    />
                  </View>
                </View>

                <TouchableOpacity
                  onPress={handleSendOtp}
                  disabled={loading}
                  activeOpacity={0.85}
                  className={`w-full py-3.5 rounded-xl flex-row items-center justify-center ${loading ? 'bg-primary-400' : 'bg-primary-600'}`}
                  style={SHADOWS.elevated}
                >
                  <Text className="text-white font-bold text-base mr-2">
                    {loading ? 'Sending OTP...' : 'Send OTP'}
                  </Text>
                  {!loading && <ArrowRight size={16} color="white" />}
                </TouchableOpacity>
              </View>
            ) : (
              <View>
                <View className="mb-4">
                  <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">6-Digit OTP</Text>
                  <View className="relative justify-center">
                    <View className="absolute left-4 z-10">
                      <KeyRound size={15} color={COLORS.neutral[400]} />
                    </View>
                    <TextInput
                      keyboardType="numeric"
                      maxLength={6}
                      value={otp}
                      onChangeText={(t) => setOtp(t.replace(/\D/g, ''))}
                      className="w-full h-12 pl-11 pr-4 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-bold tracking-widest text-neutral-900"
                      placeholder="000000"
                      placeholderTextColor={COLORS.neutral[400]}
                    />
                  </View>
                </View>

                <View className="mb-6">
                  <Text className="text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">New Password</Text>
                  <View className="relative justify-center">
                    <View className="absolute left-4 z-10">
                      <Lock size={15} color={COLORS.neutral[400]} />
                    </View>
                    <TextInput
                      secureTextEntry
                      value={newPassword}
                      onChangeText={setNewPassword}
                      className="w-full h-12 pl-11 pr-4 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                      placeholder="Minimum 6 characters"
                      placeholderTextColor={COLORS.neutral[400]}
                    />
                  </View>
                </View>

                <TouchableOpacity
                  onPress={handleResetPassword}
                  disabled={loading}
                  activeOpacity={0.85}
                  className={`w-full py-3.5 rounded-xl flex-row items-center justify-center ${loading ? 'bg-primary-400' : 'bg-primary-600'}`}
                  style={SHADOWS.elevated}
                >
                  <Text className="text-white font-bold text-base">
                    {loading ? 'Updating...' : 'Reset Password'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
