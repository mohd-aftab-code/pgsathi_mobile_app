import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
import { COLORS, SHADOWS } from '../../src/theme/tokens';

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
    <View
      style={[
        styles.screen,
        { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 14) },
      ]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Centered Main Block */}
        <View style={styles.centerSection}>
          {/* Prominent Brand Header */}
          <View style={styles.headerBlock}>
            <View style={[styles.logoBox, SHADOWS.elevated]}>
              <BrandLogo variant="stacked" width={120} height={84} />
            </View>
            <Text style={styles.title}>Welcome to PGSathi</Text>
            <Text style={styles.subtitle}>Choose how you want to continue</Text>
          </View>

          {/* Role Cards */}
          <View style={styles.cardsSection}>
            <Text style={styles.sectionLabel}>I am a</Text>

            <View style={styles.cardsRow}>
              {/* PG Owner Card */}
              <TouchableOpacity
                onPress={() => handleSelectRole('OWNER')}
                activeOpacity={0.85}
                style={[
                  styles.roleCard,
                  selectedRole === 'OWNER' ? styles.roleCardActive : styles.roleCardIdle,
                  selectedRole === 'OWNER' ? SHADOWS.elevated : SHADOWS.card,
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
                <Text style={styles.roleDesc}>List PGs, manage beds, rent &amp; enquiries</Text>
              </TouchableOpacity>

              {/* Tenants Card */}
              <TouchableOpacity
                onPress={() => handleSelectRole('TENANT')}
                activeOpacity={0.85}
                style={[
                  styles.roleCard,
                  selectedRole === 'TENANT' ? styles.roleCardActive : styles.roleCardIdle,
                  selectedRole === 'TENANT' ? SHADOWS.elevated : SHADOWS.card,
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
                <Text style={styles.roleDesc}>Search PGs, check vacant beds &amp; rent</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.infoBanner}>
              <ShieldCheck size={16} color={COLORS.primary[700]} />
              <Text style={styles.infoBannerText}>
                {selectedRole === 'TENANT'
                  ? 'Browse PGs without login. Register only when you contact an owner.'
                  : 'Sign in to your PG Owner Dashboard or start a 15-day free trial.'}
              </Text>
            </View>
          </View>

          {/* Primary Actions directly inside centered rhythm */}
          <View style={styles.actionGroup}>
            <TouchableOpacity
              onPress={handleContinue}
              activeOpacity={0.85}
              style={[styles.primaryButton, SHADOWS.elevated]}
            >
              <Text style={styles.primaryButtonText}>
                {selectedRole === 'TENANT' ? 'Explore PGs as Tenant' : 'Continue as PG Owner'}
              </Text>
              <ArrowRight size={17} color="#ffffff" />
            </TouchableOpacity>

            {selectedRole === 'OWNER' && (
              <TouchableOpacity
                onPress={() => router.push('/(auth)/register?role=OWNER')}
                activeOpacity={0.8}
                style={styles.secondaryOutlineBtn}
              >
                <Text style={styles.secondaryOutlineText}>
                  New Owner? Create Account (15-Day Trial)
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Bottom Footer Links */}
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
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 10,
    justifyContent: 'space-between',
  },
  centerSection: {
    flex: 1,
    justifyContent: 'center',
  },
  headerBlock: {
    alignItems: 'center',
    marginBottom: 22,
  },
  logoBox: {
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.neutral[900],
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.neutral[500],
    marginTop: 4,
    textAlign: 'center',
  },
  cardsSection: {
    marginBottom: 18,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.neutral[500],
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 9,
    paddingLeft: 2,
  },
  cardsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  roleCard: {
    flex: 1,
    borderRadius: 18,
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    minHeight: 128,
    justifyContent: 'space-between',
  },
  roleCardActive: {
    borderColor: COLORS.primary[600],
    backgroundColor: '#FAF8FF',
  },
  roleCardIdle: {
    borderColor: COLORS.neutral[200],
  },
  roleCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  roleIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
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
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 3,
  },
  roleDesc: {
    fontSize: 11.5,
    fontWeight: '500',
    color: COLORS.neutral[500],
    lineHeight: 16,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.primary[100],
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.primary[800],
    lineHeight: 16,
  },
  actionGroup: {
    marginTop: 2,
  },
  primaryButton: {
    width: '100%',
    height: 48,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: COLORS.primary[600],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  primaryButtonText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  secondaryOutlineBtn: {
    width: '100%',
    height: 44,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.primary[200],
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 9,
  },
  secondaryOutlineText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.primary[700],
  },
  linksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.neutral[200],
  },
  linkText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.neutral[600],
  },
  linkAccent: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary[600],
  },
  dotSep: {
    fontSize: 12,
    color: COLORS.neutral[300],
  },
});
