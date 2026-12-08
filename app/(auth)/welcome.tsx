import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Building2,
  BedDouble,
  ArrowRight,
  Check,
  ShieldCheck,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { BrandLogo } from '../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../src/theme/tokens';

type SelectedRole = 'OWNER' | 'TENANT';

export default function WelcomeRoleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedRole, setSelectedRole] = useState<SelectedRole>('TENANT');

  const handleSelectRole = (role: SelectedRole) => {
    Haptics.selectionAsync();
    setSelectedRole(role);
  };

  const handleContinue = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (selectedRole === 'TENANT') {
      router.replace('/(tenant)');
    } else {
      router.push('/(auth)/login?role=OWNER');
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Top Gradient Brand Hero */}
        <LinearGradient
          colors={GRADIENTS.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: insets.top + 20 }]}
        >
          <View style={styles.decorCircleOne} />
          <View style={styles.decorCircleTwo} />

          <View style={[styles.logoPill, SHADOWS.elevated]}>
            <BrandLogo variant="horizontal" width={174} height={46} />
          </View>
          <Text style={styles.heroTitle}>Welcome to PGSathi</Text>
          <Text style={styles.heroSubtitle}>India&apos;s smart PG search &amp; management app</Text>
        </LinearGradient>

        {/* Full-Bleed White Sheet */}
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 18) },
          ]}
        >
          <View style={styles.sheetTop}>
            <Text style={styles.sectionTitle}>How would you like to continue?</Text>

            <View style={styles.cardsRow}>
              {/* PG Owner Card */}
              <TouchableOpacity
                onPress={() => handleSelectRole('OWNER')}
                activeOpacity={0.85}
                style={[
                  styles.roleCard,
                  selectedRole === 'OWNER' ? styles.roleCardActive : styles.roleCardIdle,
                ]}
              >
                <View style={styles.roleCardTop}>
                  <View
                    style={[
                      styles.roleIconBox,
                      {
                        backgroundColor:
                          selectedRole === 'OWNER' ? COLORS.primary[600] : COLORS.neutral[100],
                      },
                    ]}
                  >
                    <Building2
                      size={21}
                      color={selectedRole === 'OWNER' ? '#ffffff' : COLORS.neutral[600]}
                    />
                  </View>
                  <View
                    style={[
                      styles.radioCircle,
                      selectedRole === 'OWNER' ? styles.radioCircleActive : styles.radioCircleIdle,
                    ]}
                  >
                    {selectedRole === 'OWNER' && <Check size={12} color="#ffffff" strokeWidth={3} />}
                  </View>
                </View>

                <Text
                  style={[
                    styles.roleTitle,
                    { color: selectedRole === 'OWNER' ? COLORS.primary[700] : COLORS.neutral[900] },
                  ]}
                >
                  PG Owner
                </Text>
                <Text style={styles.roleDesc}>List PGs, track beds, rent &amp; enquiries</Text>
              </TouchableOpacity>

              {/* Tenants Card */}
              <TouchableOpacity
                onPress={() => handleSelectRole('TENANT')}
                activeOpacity={0.85}
                style={[
                  styles.roleCard,
                  selectedRole === 'TENANT' ? styles.roleCardActive : styles.roleCardIdle,
                ]}
              >
                <View style={styles.roleCardTop}>
                  <View
                    style={[
                      styles.roleIconBox,
                      {
                        backgroundColor:
                          selectedRole === 'TENANT' ? COLORS.primary[600] : COLORS.neutral[100],
                      },
                    ]}
                  >
                    <BedDouble
                      size={21}
                      color={selectedRole === 'TENANT' ? '#ffffff' : COLORS.neutral[600]}
                    />
                  </View>
                  <View
                    style={[
                      styles.radioCircle,
                      selectedRole === 'TENANT' ? styles.radioCircleActive : styles.radioCircleIdle,
                    ]}
                  >
                    {selectedRole === 'TENANT' && <Check size={12} color="#ffffff" strokeWidth={3} />}
                  </View>
                </View>

                <Text
                  style={[
                    styles.roleTitle,
                    { color: selectedRole === 'TENANT' ? COLORS.primary[700] : COLORS.neutral[900] },
                  ]}
                >
                  Tenants
                </Text>
                <Text style={styles.roleDesc}>Find verified PGs, rooms &amp; rent</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.hintRow}>
              <ShieldCheck size={16} color={COLORS.primary[700]} />
              <Text style={styles.hintText}>
                {selectedRole === 'TENANT'
                  ? 'Explore all PGs without login. Register only when you contact an owner.'
                  : 'Sign in directly to your PG Owner Dashboard or start a 15-day free trial.'}
              </Text>
            </View>
          </View>

          <View style={styles.bottomActions}>
            <TouchableOpacity
              onPress={handleContinue}
              activeOpacity={0.85}
              style={[styles.primaryButton, SHADOWS.elevated]}
            >
              <Text style={styles.primaryButtonText}>
                {selectedRole === 'TENANT' ? 'Explore PGs as Tenant' : 'Continue as PG Owner'}
              </Text>
              <ArrowRight size={18} color="#ffffff" />
            </TouchableOpacity>

            {selectedRole === 'OWNER' && (
              <TouchableOpacity
                onPress={() => router.push('/(auth)/register?role=OWNER')}
                activeOpacity={0.8}
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>
                  New PG Owner? Register (15-Day Free Trial)
                </Text>
              </TouchableOpacity>
            )}

            <View style={styles.linksRow}>
              <TouchableOpacity
                onPress={() => router.push('/(auth)/login?role=MANAGER')}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.linkText}>Manager Login</Text>
              </TouchableOpacity>
              <Text style={styles.dotSep}>•</Text>
              <TouchableOpacity
                onPress={() => router.push('/(auth)/login?role=PARTNER')}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.linkText}>Partner Portal</Text>
              </TouchableOpacity>
              {selectedRole === 'TENANT' && (
                <>
                  <Text style={styles.dotSep}>•</Text>
                  <TouchableOpacity
                    onPress={() => router.push('/(auth)/login?role=TENANT')}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Text style={styles.linkAccent}>Tenant Login</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
  },
  hero: {
    paddingHorizontal: 22,
    paddingBottom: 46,
    alignItems: 'center',
    overflow: 'hidden',
  },
  decorCircleOne: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -45,
    right: -45,
  },
  decorCircleTwo: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(255,255,255,0.07)',
    bottom: 10,
    left: -35,
  },
  logoPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 20,
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 23,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: '#EDE9FE',
    marginTop: 4,
    textAlign: 'center',
  },
  sheet: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -24,
    paddingHorizontal: 20,
    paddingTop: 24,
    justifyContent: 'space-between',
  },
  sheetTop: {
    flex: 1,
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.neutral[800],
    marginBottom: 14,
  },
  cardsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  roleCard: {
    flex: 1,
    borderRadius: 18,
    padding: 15,
    minHeight: 138,
    justifyContent: 'space-between',
  },
  roleCardActive: {
    backgroundColor: '#F5F3FF',
    borderWidth: 1.75,
    borderColor: COLORS.primary[600],
  },
  roleCardIdle: {
    backgroundColor: COLORS.neutral[50],
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
  },
  roleCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  roleIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircle: {
    width: 21,
    height: 21,
    borderRadius: 10.5,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleActive: {
    backgroundColor: COLORS.primary[600],
    borderColor: COLORS.primary[600],
  },
  radioCircleIdle: {
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.neutral[300],
  },
  roleTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    marginBottom: 4,
  },
  roleDesc: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.neutral[500],
    lineHeight: 16.5,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary[50],
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    gap: 9,
  },
  hintText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary[800],
    lineHeight: 16.5,
  },
  bottomActions: {
    paddingTop: 18,
  },
  primaryButton: {
    width: '100%',
    height: 50,
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: COLORS.primary[600],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  secondaryBtn: {
    width: '100%',
    height: 44,
    borderRadius: 13,
    backgroundColor: COLORS.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary[700],
  },
  linksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutral[100],
  },
  linkText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.neutral[600],
  },
  linkAccent: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.primary[600],
  },
  dotSep: {
    fontSize: 12,
    color: COLORS.neutral[300],
  },
});
