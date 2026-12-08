import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Phone,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Lock,
  KeyRound,
  CheckCircle2,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { api, extractErrorMessage } from '../../src/services/api';
import { COLORS, GRADIENTS, SHADOWS } from '../../src/theme/tokens';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'send' | 'verify' | 'done'>('send');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async () => {
    if (phone.length !== 10) return setError('Please enter a valid 10-digit mobile number');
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
    <View className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <LinearGradient
            colors={GRADIENTS.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ paddingBottom: 42 }}
          >
            <SafeAreaView edges={['top']}>
              <View className="px-5 pt-2 pb-4">
                <View className="flex-row items-center mb-5">
                  <TouchableOpacity
                    onPress={() =>
                      router.canGoBack() ? router.back() : router.replace('/(auth)/login')
                    }
                    className="flex-row items-center bg-white/15 border border-white/25 px-3.5 py-2 rounded-full"
                  >
                    <ArrowLeft size={15} color="#ffffff" />
                    <Text className="text-xs font-bold text-white ml-1.5">Back</Text>
                  </TouchableOpacity>
                </View>

                <View className="flex-row items-center gap-3.5">
                  <View className="w-14 h-14 rounded-2xl bg-white/20 border border-white/30 items-center justify-center">
                    <KeyRound size={25} color="#ffffff" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-2xl font-black text-white tracking-tight">
                      Reset Password
                    </Text>
                    <Text className="text-primary-100 text-xs font-medium mt-1 leading-4">
                      {step === 'send'
                        ? 'Recover your account quickly via mobile OTP'
                        : step === 'verify'
                        ? `Enter OTP sent to +91 ${phone}`
                        : 'Your account access has been restored'}
                    </Text>
                  </View>
                </View>
              </View>
            </SafeAreaView>
          </LinearGradient>

          <View className="flex-1 bg-white rounded-t-[32px] -mt-6 px-6 pt-7 pb-8">
            {error ? (
              <View className="flex-row items-center bg-red-50 border border-red-200 p-3.5 rounded-2xl mb-5">
                <AlertTriangle size={17} color={COLORS.error} />
                <Text className="text-xs font-semibold text-red-700 ml-2 flex-1 leading-4">
                  {error}
                </Text>
              </View>
            ) : null}

            {step === 'done' ? (
              <View className="items-center py-6">
                <View className="w-20 h-20 bg-emerald-50 rounded-full items-center justify-center mb-5 border border-emerald-200">
                  <ShieldCheck size={40} color="#059669" />
                </View>
                <Text className="text-2xl font-black text-neutral-900 mb-2 text-center">
                  Password Updated
                </Text>
                <Text className="text-sm text-neutral-500 text-center mb-7 leading-5">
                  You can now sign in with your new password.
                </Text>
                <TouchableOpacity
                  onPress={() => router.replace('/(auth)/login')}
                  activeOpacity={0.85}
                  className="w-full h-[54px] bg-primary-600 rounded-2xl flex-row items-center justify-center gap-2"
                  style={SHADOWS.elevated}
                >
                  <Text className="text-white font-black text-base">Back to Sign In</Text>
                  <ArrowRight size={18} color="#ffffff" />
                </TouchableOpacity>
              </View>
            ) : step === 'send' ? (
              <View>
                <View className="mb-6">
                  <View className="flex-row items-center justify-between mb-1.5">
                    <Text className="text-xs font-bold text-neutral-700">
                      Registered Mobile Number
                    </Text>
                    <Text
                      className={`text-[11px] font-bold ${
                        phone.length === 10 ? 'text-emerald-600' : 'text-neutral-400'
                      }`}
                    >
                      {phone.length}/10
                    </Text>
                  </View>
                  <View
                    className={`h-[54px] rounded-2xl border-2 px-3.5 flex-row items-center ${
                      focusedField === 'phone'
                        ? 'border-primary-600 bg-white'
                        : 'border-neutral-200 bg-neutral-50'
                    }`}
                  >
                    <View className="flex-row items-center bg-white border border-neutral-200 px-2.5 py-1.5 rounded-xl mr-2.5">
                      <Phone size={13} color={COLORS.primary[700]} />
                      <Text className="text-xs font-extrabold text-neutral-800 ml-1">+91</Text>
                    </View>
                    <TextInput
                      keyboardType="phone-pad"
                      maxLength={10}
                      returnKeyType="done"
                      value={phone}
                      onFocus={() => setFocusedField('phone')}
                      onBlur={() => setFocusedField(null)}
                      onSubmitEditing={handleSendOtp}
                      onChangeText={(t) => setPhone(t.replace(/\D/g, ''))}
                      className="flex-1 text-base font-bold text-neutral-900"
                      placeholder="10-digit mobile number"
                      placeholderTextColor={COLORS.neutral[400]}
                    />
                    {phone.length === 10 && <CheckCircle2 size={18} color="#16a34a" />}
                  </View>
                </View>

                <TouchableOpacity
                  onPress={handleSendOtp}
                  disabled={loading}
                  activeOpacity={0.85}
                  className={`w-full h-[54px] rounded-2xl flex-row items-center justify-center gap-2 ${
                    loading ? 'bg-primary-400' : 'bg-primary-600'
                  }`}
                  style={SHADOWS.elevated}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <>
                      <Text className="text-white font-black text-base">Send Reset OTP</Text>
                      <ArrowRight size={18} color="#ffffff" />
                    </>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <View>
                <View className="mb-4">
                  <Text className="text-xs font-bold text-neutral-700 mb-1.5">6-Digit OTP</Text>
                  <View
                    className={`h-[54px] rounded-2xl border-2 px-4 flex-row items-center ${
                      focusedField === 'otp'
                        ? 'border-primary-600 bg-white'
                        : 'border-neutral-200 bg-neutral-50'
                    }`}
                  >
                    <KeyRound size={17} color={COLORS.neutral[500]} />
                    <TextInput
                      keyboardType="number-pad"
                      maxLength={6}
                      value={otp}
                      onFocus={() => setFocusedField('otp')}
                      onBlur={() => setFocusedField(null)}
                      onChangeText={(t) => setOtp(t.replace(/\D/g, ''))}
                      className="flex-1 text-lg font-black tracking-[6px] text-neutral-900 ml-3"
                      placeholder="• • • • • •"
                      placeholderTextColor={COLORS.neutral[400]}
                    />
                  </View>
                </View>

                <View className="mb-6">
                  <Text className="text-xs font-bold text-neutral-700 mb-1.5">
                    New Password (min 6 chars)
                  </Text>
                  <View
                    className={`h-[54px] rounded-2xl border-2 px-4 flex-row items-center ${
                      focusedField === 'newPass'
                        ? 'border-primary-600 bg-white'
                        : 'border-neutral-200 bg-neutral-50'
                    }`}
                  >
                    <Lock size={17} color={COLORS.neutral[500]} />
                    <TextInput
                      secureTextEntry
                      value={newPassword}
                      onFocus={() => setFocusedField('newPass')}
                      onBlur={() => setFocusedField(null)}
                      onSubmitEditing={handleResetPassword}
                      onChangeText={setNewPassword}
                      className="flex-1 text-base font-semibold text-neutral-900 ml-3"
                      placeholder="Minimum 6 characters"
                      placeholderTextColor={COLORS.neutral[400]}
                    />
                  </View>
                </View>

                <TouchableOpacity
                  onPress={handleResetPassword}
                  disabled={loading}
                  activeOpacity={0.85}
                  className={`w-full h-[54px] rounded-2xl flex-row items-center justify-center gap-2 ${
                    loading ? 'bg-primary-400' : 'bg-primary-600'
                  }`}
                  style={SHADOWS.elevated}
                >
                  {loading ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <>
                      <Text className="text-white font-black text-base">Update Password</Text>
                      <ArrowRight size={18} color="#ffffff" />
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
