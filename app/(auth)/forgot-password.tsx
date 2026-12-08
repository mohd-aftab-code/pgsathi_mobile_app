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
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace('/(auth)/login')
            }
            activeOpacity={0.75}
            style={styles.backBtn}
          >
            <ArrowLeft size={20} color={COLORS.neutral[900]} />
          </TouchableOpacity>
          {step !== 'done' && (
            <View style={styles.stepPill}>
              <Text style={styles.stepPillText}>
                {step === 'send' ? 'STEP 1 OF 2' : 'STEP 2 OF 2'}
              </Text>
            </View>
          )}
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 24) },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerBlock}>
            <View style={styles.iconCircle}>
              <KeyRound size={22} color={COLORS.primary[700]} />
            </View>
            <Text style={styles.title}>Reset Password</Text>
            <Text style={styles.subtitle}>
              {step === 'send'
                ? 'Enter your registered phone number to receive a 6-digit OTP.'
                : step === 'verify'
                ? `Enter the 6-digit OTP sent to +91 ${phone} and set a new password.`
                : 'Your password has been updated successfully.'}
            </Text>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <AlertTriangle size={17} color={COLORS.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {step === 'done' ? (
            <View style={styles.doneCard}>
              <View style={styles.doneIconCircle}>
                <ShieldCheck size={38} color={COLORS.success} />
              </View>
              <Text style={styles.doneTitle}>Password Updated</Text>
              <Text style={styles.doneSub}>
                You can now sign in with your new password.
              </Text>
              <TouchableOpacity
                onPress={() => router.replace('/(auth)/login')}
                activeOpacity={0.85}
                style={[styles.primaryBtn, { backgroundColor: COLORS.primary[600] }, SHADOWS.elevated]}
              >
                <Text style={styles.primaryBtnText}>Back to Sign In</Text>
                <ArrowRight size={18} color="#ffffff" />
              </TouchableOpacity>
            </View>
          ) : step === 'send' ? (
            <View>
              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.fieldLabel}>Registered Mobile Number</Text>
                  <Text
                    style={[
                      styles.counterText,
                      phone.length === 10 && { color: COLORS.success },
                    ]}
                  >
                    {phone.length}/10
                  </Text>
                </View>
                <View
                  style={[
                    styles.inputRow,
                    focusedField === 'phone' ? styles.inputFocused : styles.inputIdle,
                  ]}
                >
                  <View style={styles.countryBadge}>
                    <Phone size={13} color={COLORS.primary[700]} />
                    <Text style={styles.countryCode}>+91</Text>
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
                    style={styles.textInput}
                    placeholder="10-digit mobile number"
                    placeholderTextColor={COLORS.neutral[400]}
                  />
                  {phone.length === 10 && <CheckCircle2 size={18} color={COLORS.success} />}
                </View>
              </View>

              <TouchableOpacity
                onPress={handleSendOtp}
                disabled={loading}
                activeOpacity={0.85}
                style={[
                  styles.primaryBtn,
                  { backgroundColor: loading ? COLORS.primary[400] : COLORS.primary[600] },
                  SHADOWS.elevated,
                ]}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <>
                    <Text style={styles.primaryBtnText}>Send Reset OTP</Text>
                    <ArrowRight size={18} color="#ffffff" />
                  </>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>6-Digit OTP</Text>
                <View
                  style={[
                    styles.inputRow,
                    focusedField === 'otp' ? styles.inputFocused : styles.inputIdle,
                  ]}
                >
                  <KeyRound size={17} color={COLORS.neutral[500]} />
                  <TextInput
                    keyboardType="number-pad"
                    maxLength={6}
                    value={otp}
                    onFocus={() => setFocusedField('otp')}
                    onBlur={() => setFocusedField(null)}
                    onChangeText={(t) => setOtp(t.replace(/\D/g, ''))}
                    style={[styles.textInput, { marginLeft: 10, letterSpacing: 6, fontSize: 18 }]}
                    placeholder="000000"
                    placeholderTextColor={COLORS.neutral[400]}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>New Password (min 6 chars)</Text>
                <View
                  style={[
                    styles.inputRow,
                    focusedField === 'newPass' ? styles.inputFocused : styles.inputIdle,
                  ]}
                >
                  <Lock size={17} color={COLORS.neutral[500]} />
                  <TextInput
                    secureTextEntry
                    value={newPassword}
                    onFocus={() => setFocusedField('newPass')}
                    onBlur={() => setFocusedField(null)}
                    onSubmitEditing={handleResetPassword}
                    onChangeText={setNewPassword}
                    style={[styles.textInput, { marginLeft: 10 }]}
                    placeholder="Minimum 6 characters"
                    placeholderTextColor={COLORS.neutral[400]}
                  />
                </View>
              </View>

              <TouchableOpacity
                onPress={handleResetPassword}
                disabled={loading}
                activeOpacity={0.85}
                style={[
                  styles.primaryBtn,
                  { backgroundColor: loading ? COLORS.primary[400] : COLORS.primary[600] },
                  SHADOWS.elevated,
                ]}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <>
                    <Text style={styles.primaryBtnText}>Update Password</Text>
                    <ArrowRight size={18} color="#ffffff" />
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: COLORS.primary[50],
  },
  stepPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary[700],
    letterSpacing: 0.6,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  headerBlock: {
    marginBottom: 24,
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.primary[50],
    borderWidth: 1,
    borderColor: COLORS.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.neutral[900],
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.neutral[500],
    marginTop: 6,
    lineHeight: 20,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 14,
    padding: 13,
    marginBottom: 18,
  },
  errorText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#B91C1C',
  },
  doneCard: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  doneIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  doneTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.neutral[900],
    marginBottom: 6,
  },
  doneSub: {
    fontSize: 14,
    color: COLORS.neutral[500],
    marginBottom: 26,
    textAlign: 'center',
  },
  fieldGroup: {
    marginBottom: 18,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.neutral[700],
    marginBottom: 7,
  },
  counterText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.neutral[400],
  },
  inputRow: {
    height: 54,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputIdle: {
    backgroundColor: COLORS.neutral[50],
    borderColor: COLORS.neutral[200],
  },
  inputFocused: {
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.primary[600],
  },
  countryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    marginRight: 10,
    gap: 4,
  },
  countryCode: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.neutral[800],
  },
  textInput: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.neutral[900],
    paddingVertical: 0,
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  primaryBtn: {
    width: '100%',
    height: 54,
    minHeight: 54,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 8,
    marginTop: 6,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
