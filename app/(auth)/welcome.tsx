import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Rect, Polygon } from 'react-native-svg';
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

const PG_BUILDING_IMAGE = require('../../assets/welcome-pg-building.png');

function CardCitySilhouette({ variant, active }: { variant: 'owner' | 'tenant'; active: boolean }) {
  const fillPrimary = active ? '#C4B5FD' : '#E2E8F0';
  const fillSecondary = active ? '#DDD6FE' : '#EEF2F7';

  if (variant === 'owner') {
    return (
      <Svg
        width="100%"
        height={38}
        viewBox="0 0 160 38"
        preserveAspectRatio="none"
        style={styles.cardSkyline}
        pointerEvents="none"
      >
        <Rect x="4" y="18" width="16" height="20" rx="1.5" fill={fillSecondary} opacity={0.75} />
        <Rect x="23" y="10" width="22" height="28" rx="1.5" fill={fillPrimary} opacity={0.55} />
        <Rect x="49" y="20" width="18" height="18" rx="1.5" fill={fillSecondary} opacity={0.8} />
        <Rect x="72" y="14" width="20" height="24" rx="1.5" fill={fillPrimary} opacity={0.5} />
        <Rect x="96" y="8" width="24" height="30" rx="1.5" fill={fillPrimary} opacity={0.65} />
        <Rect x="124" y="17" width="18" height="21" rx="1.5" fill={fillSecondary} opacity={0.8} />
        <Rect x="145" y="22" width="13" height="16" rx="1.5" fill={fillPrimary} opacity={0.45} />
      </Svg>
    );
  }

  return (
    <Svg
      width="100%"
      height={44}
      viewBox="0 0 160 44"
      preserveAspectRatio="none"
      style={styles.cardSkyline}
      pointerEvents="none"
    >
      {/* Left small house */}
      <Polygon points="8,28 22,19 36,28" fill={fillPrimary} opacity={0.55} />
      <Rect x="11" y="28" width="22" height="16" fill={fillSecondary} opacity={0.75} />
      {/* Middle pitched-roof PG */}
      <Polygon points="44,23 64,12 84,23" fill={fillPrimary} opacity={0.7} />
      <Rect x="47" y="23" width="34" height="21" fill={fillPrimary} opacity={0.48} />
      <Rect x="54" y="28" width="6" height="6" rx="1" fill="#FFFFFF" opacity={0.7} />
      <Rect x="67" y="28" width="6" height="6" rx="1" fill="#FFFFFF" opacity={0.7} />
      {/* Right multi-story PG */}
      <Polygon points="96,17 121,4 146,17" fill={fillPrimary} opacity={0.8} />
      <Rect x="100" y="17" width="42" height="27" fill={fillPrimary} opacity={0.55} />
      <Rect x="108" y="22" width="6" height="6" rx="1" fill="#FFFFFF" opacity={0.75} />
      <Rect x="118" y="22" width="6" height="6" rx="1" fill="#FFFFFF" opacity={0.75} />
      <Rect x="128" y="22" width="6" height="6" rx="1" fill="#FFFFFF" opacity={0.75} />
      <Rect x="116" y="33" width="10" height="11" rx="1" fill="#FFFFFF" opacity={0.65} />
    </Svg>
  );
}

export default function WelcomeRoleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [selectedRole, setSelectedRole] = useState<SelectedRole>('TENANT');

  const isCompact = width < 360;
  const logoWidth = isCompact ? 132 : 162;
  const logoHeight = isCompact ? 34 : 42;
  const buildingWidth = Math.min(Math.round(width * 0.56), 248);
  const buildingHeight = Math.round(buildingWidth * 0.75);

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
      {/* Bottom Decorative Waves & City Skyline (non-interactive, behind footer spacing) */}
      <View style={styles.bottomDecorWrapper} pointerEvents="none">
        <Svg
          width={width}
          height={92}
          viewBox="0 0 390 92"
          preserveAspectRatio="none"
        >
          {/* Soft light-purple background waves */}
          <Path
            d="M0,48 C95,22 185,68 295,46 C340,37 370,30 390,34 L390,92 L0,92 Z"
            fill="#F5F3FF"
          />
          <Path
            d="M0,62 C110,82 225,52 390,68 L390,92 L0,92 Z"
            fill="#EDE9FE"
            opacity={0.75}
          />
          {/* Subtle city skyline silhouette on the right */}
          <Rect x="198" y="54" width="14" height="38" rx="1" fill="#DDD6FE" opacity={0.6} />
          <Rect x="215" y="42" width="18" height="50" rx="1" fill="#C4B5FD" opacity={0.5} />
          <Rect x="237" y="49" width="22" height="43" rx="1" fill="#DDD6FE" opacity={0.65} />
          <Rect x="242" y="54" width="4" height="5" fill="#FFFFFF" opacity={0.7} />
          <Rect x="250" y="54" width="4" height="5" fill="#FFFFFF" opacity={0.7} />
          <Rect x="263" y="34" width="26" height="58" rx="1.5" fill="#C4B5FD" opacity={0.55} />
          <Rect x="269" y="41" width="5" height="6" fill="#FFFFFF" opacity={0.75} />
          <Rect x="278" y="41" width="5" height="6" fill="#FFFFFF" opacity={0.75} />
          <Rect x="269" y="51" width="5" height="6" fill="#FFFFFF" opacity={0.75} />
          <Rect x="278" y="51" width="5" height="6" fill="#FFFFFF" opacity={0.75} />
          <Rect x="293" y="46" width="20" height="46" rx="1" fill="#DDD6FE" opacity={0.65} />
          <Rect x="317" y="38" width="24" height="54" rx="1.5" fill="#C4B5FD" opacity={0.5} />
          <Rect x="323" y="45" width="4" height="5" fill="#FFFFFF" opacity={0.75} />
          <Rect x="331" y="45" width="4" height="5" fill="#FFFFFF" opacity={0.75} />
          <Rect x="345" y="52" width="18" height="40" rx="1" fill="#DDD6FE" opacity={0.6} />
          <Rect x="366" y="44" width="20" height="48" rx="1" fill="#C4B5FD" opacity={0.45} />
        </Svg>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* A. Hero Section */}
        <LinearGradient
          colors={['#7c3aed', '#6d28d9', '#5b21b6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: insets.top + 14 }]}
        >
          {/* Decorative soft purple arc */}
          <View style={styles.heroArcLeft} />

          {/* Right-aligned 3D PG Building Illustration blended into purple sky */}
          <Image
            source={PG_BUILDING_IMAGE}
            style={[
              styles.heroBuildingImg,
              {
                top: insets.top + 4,
                width: buildingWidth,
                height: buildingHeight,
              },
            ]}
            resizeMode="contain"
            accessibilityLabel="Modern PG building illustration"
          />

          {/* Left-aligned Logo Pill */}
          <View style={styles.heroTopRow}>
            <View style={[styles.logoPill, SHADOWS.elevated]}>
              <BrandLogo variant="horizontal" width={logoWidth} height={logoHeight} />
            </View>
          </View>

          {/* Hero Title & Subtitle */}
          <View style={styles.heroTextBlock}>
            <Text style={[styles.heroTitle, isCompact && { fontSize: 22 }]}>
              Welcome to PGSathi
            </Text>
            <Text style={styles.heroSubtitle}>
              India&apos;s smart PG search &amp; management app
            </Text>
            <Svg width={120} height={10} viewBox="0 0 120 10" style={styles.goldSwoosh}>
              <Path
                d="M2,8 Q60,1 118,7"
                stroke="#f59e0b"
                strokeWidth={2.4}
                strokeLinecap="round"
                fill="none"
                opacity={0.92}
              />
            </Svg>
          </View>

          {/* Smooth Curved Wave Transition into White Section */}
          <View style={styles.heroWaveContainer} pointerEvents="none">
            <Svg width={width} height={48} viewBox="0 0 390 48" preserveAspectRatio="none">
              <Path
                d="M0,32 C85,14 165,38 252,24 C318,14 358,4 390,14 L390,48 L0,48 Z"
                fill="#DDD6FE"
                opacity={0.52}
              />
              <Path
                d="M0,24 C65,4 155,42 262,31 C325,24 362,15 390,22 L390,48 L0,48 Z"
                fill="#FFFFFF"
              />
            </Svg>
          </View>
        </LinearGradient>

        {/* Main White Content Container */}
        <View
          style={[
            styles.contentContainer,
            { paddingBottom: Math.max(insets.bottom, 16) + 52 },
          ]}
        >
          <View style={styles.contentInner}>
            {/* B. Role Selection Section */}
            <View style={styles.sectionBlock}>
              <View style={styles.accentBar} />
              <Text style={styles.sectionTitle}>How would you like to continue?</Text>

              <View style={styles.cardsRow}>
                {/* CARD 1 – PG Owner */}
                <TouchableOpacity
                  onPress={() => handleSelectRole('OWNER')}
                  activeOpacity={0.86}
                  style={[
                    styles.roleCard,
                    selectedRole === 'OWNER'
                      ? [styles.roleCardActive, SHADOWS.elevated]
                      : [styles.roleCardIdle, SHADOWS.card],
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: selectedRole === 'OWNER' }}
                >
                  <CardCitySilhouette variant="owner" active={selectedRole === 'OWNER'} />

                  <View style={styles.roleCardTop}>
                    <View
                      style={[
                        styles.roleIconCircle,
                        {
                          backgroundColor:
                            selectedRole === 'OWNER' ? COLORS.primary[600] : '#F3EEFF',
                        },
                      ]}
                    >
                      <Building2
                        size={21}
                        color={selectedRole === 'OWNER' ? '#FFFFFF' : COLORS.neutral[800]}
                      />
                    </View>
                    <View
                      style={[
                        styles.radioCircle,
                        selectedRole === 'OWNER'
                          ? styles.radioCircleActive
                          : styles.radioCircleIdle,
                      ]}
                    >
                      {selectedRole === 'OWNER' && (
                        <Check size={12} color="#FFFFFF" strokeWidth={3} />
                      )}
                    </View>
                  </View>

                  <Text
                    style={[
                      styles.roleTitle,
                      {
                        color:
                          selectedRole === 'OWNER'
                            ? COLORS.primary[600]
                            : COLORS.neutral[900],
                      },
                    ]}
                  >
                    PG Owner
                  </Text>
                  <Text style={styles.roleDesc}>
                    List PGs, track beds, rent &amp; enquiries
                  </Text>
                </TouchableOpacity>

                {/* CARD 2 – Tenants */}
                <TouchableOpacity
                  onPress={() => handleSelectRole('TENANT')}
                  activeOpacity={0.86}
                  style={[
                    styles.roleCard,
                    selectedRole === 'TENANT'
                      ? [styles.roleCardActive, SHADOWS.elevated]
                      : [styles.roleCardIdle, SHADOWS.card],
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: selectedRole === 'TENANT' }}
                >
                  <CardCitySilhouette variant="tenant" active={selectedRole === 'TENANT'} />

                  <View style={styles.roleCardTop}>
                    <View
                      style={[
                        styles.roleIconCircle,
                        {
                          backgroundColor:
                            selectedRole === 'TENANT' ? COLORS.primary[600] : '#F3EEFF',
                        },
                      ]}
                    >
                      <BedDouble
                        size={21}
                        color={selectedRole === 'TENANT' ? '#FFFFFF' : COLORS.neutral[800]}
                      />
                    </View>
                    <View
                      style={[
                        styles.radioCircle,
                        selectedRole === 'TENANT'
                          ? styles.radioCircleActive
                          : styles.radioCircleIdle,
                      ]}
                    >
                      {selectedRole === 'TENANT' && (
                        <Check size={12} color="#FFFFFF" strokeWidth={3} />
                      )}
                    </View>
                  </View>

                  <Text
                    style={[
                      styles.roleTitle,
                      {
                        color:
                          selectedRole === 'TENANT'
                            ? COLORS.primary[600]
                            : COLORS.neutral[900],
                      },
                    ]}
                  >
                    Tenants
                  </Text>
                  <Text style={styles.roleDesc}>
                    Find verified PGs, rooms &amp; rent
                  </Text>
                </TouchableOpacity>
              </View>

              {/* C. Information Banner */}
              <View style={styles.infoBanner}>
                <ShieldCheck size={20} color={COLORS.primary[600]} />
                <View style={styles.infoDivider} />
                <Text style={styles.infoText}>
                  {selectedRole === 'TENANT'
                    ? 'Explore all PGs without login. Register only when you contact an owner.'
                    : 'Sign in directly to your PG Owner Dashboard or create a new Owner account.'}
                </Text>
              </View>
            </View>

            {/* D. Main CTA Button & E. Bottom Navigation Links */}
            <View style={styles.bottomActions}>
              <TouchableOpacity
                onPress={handleContinue}
                activeOpacity={0.88}
                style={[styles.ctaShadowWrap, SHADOWS.elevated]}
              >
                <LinearGradient
                  colors={['#8b5cf6', '#7c3aed', '#6d28d9']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.primaryButton}
                >
                  <Text style={styles.primaryButtonText}>
                    {selectedRole === 'TENANT'
                      ? 'Explore PGs as Tenant'
                      : 'Continue as PG Owner'}
                  </Text>
                  <ArrowRight size={19} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>

              {selectedRole === 'OWNER' && (
                <TouchableOpacity
                  onPress={() => router.push('/(auth)/register?role=OWNER')}
                  activeOpacity={0.8}
                  style={styles.secondaryBtn}
                >
                  <Text style={styles.secondaryBtnText}>
                    New PG Owner? Create Account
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
                <Text style={styles.dotSep}>•</Text>
                <TouchableOpacity
                  onPress={() => router.push('/(auth)/login?role=TENANT')}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.linkAccent}>Tenant Login</Text>
                </TouchableOpacity>
              </View>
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
  bottomDecorWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 0,
  },
  hero: {
    paddingHorizontal: 18,
    paddingBottom: 46,
    overflow: 'hidden',
    position: 'relative',
  },
  heroArcLeft: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.18)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    top: -105,
    left: -72,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 2,
  },
  logoPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    alignSelf: 'flex-start',
    zIndex: 2,
  },
  heroBuildingImg: {
    position: 'absolute',
    right: -6,
    zIndex: 1,
  },
  heroTextBlock: {
    marginTop: 18,
    zIndex: 3,
  },
  heroTitle: {
    fontSize: 25,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(46, 16, 101, 0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  heroSubtitle: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#EDE9FE',
    marginTop: 3,
    textShadowColor: 'rgba(46, 16, 101, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  goldSwoosh: {
    marginTop: 7,
    marginLeft: 78,
  },
  heroWaveContainer: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    zIndex: 3,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 6,
    zIndex: 2,
  },
  contentInner: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    justifyContent: 'space-between',
  },
  sectionBlock: {
    paddingTop: 4,
  },
  accentBar: {
    width: 36,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: COLORS.primary[600],
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: COLORS.neutral[900],
    marginBottom: 14,
    letterSpacing: -0.2,
  },
  cardsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  roleCard: {
    flex: 1,
    borderRadius: 20,
    padding: 15,
    paddingBottom: 34,
    minHeight: 168,
    overflow: 'hidden',
    position: 'relative',
  },
  roleCardActive: {
    backgroundColor: '#F5F3FF',
    borderWidth: 1.75,
    borderColor: COLORS.primary[600],
  },
  roleCardIdle: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
  },
  cardSkyline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  roleCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  roleIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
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
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  roleDesc: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.neutral[500],
    lineHeight: 16.5,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4F1FF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  infoDivider: {
    width: 1.5,
    height: 28,
    backgroundColor: COLORS.primary[400],
    marginHorizontal: 12,
    borderRadius: 1,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.neutral[700],
    lineHeight: 17,
  },
  bottomActions: {
    paddingTop: 20,
  },
  ctaShadowWrap: {
    borderRadius: 999,
  },
  primaryButton: {
    width: '100%',
    height: 54,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.1,
  },
  secondaryBtn: {
    width: '100%',
    height: 44,
    borderRadius: 999,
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
  },
  linkText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.neutral[700],
  },
  linkAccent: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.primary[600],
  },
  dotSep: {
    fontSize: 12,
    color: COLORS.neutral[400],
  },
});
