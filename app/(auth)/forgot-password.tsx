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
import { BrandLogo } from '../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../src/theme/tokens';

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
    <View style={styles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <LinearGradient
            colors={GRADIENTS.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.hero, { paddingTop: insets.top + 8 }]}
          >
            <View style={styles.decorCircle} />

            <View style={styles.topBar}>
              <TouchableOpacity
                onPress={() =>
                  router.canGoBack() ? router.back() : router.replace('/(auth)/login')
                }
                activeOpacity={0.75}
                style={styles.backBtn}
              >
                <ArrowLeft size={18} color="#FFFFFF" />
              </TouchableOpacity>
              {step !== 'done' && (
                <View style={styles.stepPill}>
                  <Text style={styles.stepPillText}>
                    {step === 'send' ? 'STEP 1 OF 2' : 'STEP 2 OF 2'}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.heroCenter}>
              <View style={[styles.logoPill, SHADOWS.elevated]}>
                <BrandLogo variant="horizontal" width={150} height={38} />
              </View>
              <Text style={styles.heroTitle}>Reset Password</Text>
              <Text style={styles.heroSubtitle}>
                {step === 'send'
                  ? 'Enter your registered phone number to receive an OTP'
                  : step === 'verify'
                  ? `Enter the 6-digit OTP sent to +91 ${phone}`
                  : 'Your password has been updated'}
              </Text>
            </View>
          </LinearGradient>

          <View
            style={[
              styles.sheet,
              { paddingBottom: Math.max(insets.bottom, 22) },
            ]}
          >
            <View style={styles.sheetBody}>
              {error ? (
                <View style={styles.errorBox}>
                  <AlertTriangle size={17} color={COLORS.error} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              {step === 'done' ? (
                <View style={styles.doneCard}>
                  <View style={styles.doneIconCircle}>
                    <ShieldCheck size={36} color={COLORS.success} />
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
                      <Phone size={15} color={COLORS.primary[700]} />
                      <Text style={styles.countryCode}>+91</Text>
                      <View style={styles.dividerV} />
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
                      <KeyRound size={16} color={COLORS.neutral[500]} />
                      <TextInput
                        keyboardType="number-pad"
                        maxLength={6}
                        value={otp}
                        onFocus={() => setFocusedField('otp')}
                        onBlur={() => setFocusedField(null)}
                        onChangeText={(t) => setOtp(t.replace(/\D/g, ''))}
                        style={[styles.textInput, { marginLeft: 10, letterSpacing: 6, fontSize: 17 }]}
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
                      <Lock size={16} color={COLORS.neutral[500]} />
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
            </View>
          </View>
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
  scrollContent: {
    flexGrow: 1,
  },
  hero: {
    paddingHorizontal: 20,
    paddingBottom: 42,
    overflow: 'hidden',
  },
  decorCircle: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -40,
    right: -40,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  stepPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  heroCenter: {
    alignItems: 'center',
  },
  logoPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    marginBottom: 12,
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#EDE9FE',
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 17,
  },
  sheet: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -24,
    paddingHorizontal: 22,
    paddingTop: 26,
  },
  sheetBody: {
    flex: 1,
    justifyContent: 'center',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: '#B91C1C',
  },
  doneCard: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  doneIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  doneTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.neutral[900],
    marginBottom: 6,
  },
  doneSub: {
    fontSize: 13.5,
    color: COLORS.neutral[500],
    marginBottom: 22,
    textAlign: 'center',
  },
  fieldGroup: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.neutral[700],
    marginBottom: 6,
  },
  counterText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.neutral[400],
  },
  inputRow: {
    height: 48,
    borderRadius: 13,
    borderWidth: 1.25,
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
  countryCode: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.neutral[800],
    marginLeft: 6,
  },
  dividerV: {
    width: 1,
    height: 20,
    backgroundColor: COLORS.neutral[300],
    marginHorizontal: 10,
  },
  textInput: {
    flex: 1,
    height: '100%',
    fontSize: 14.5,
    fontWeight: '600',
    color: COLORS.neutral[900],
    paddingVertical: 0,
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  primaryBtn: {
    width: '100%',
    height: 50,
    minHeight: 50,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    gap: 8,
    marginTop: 4,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
