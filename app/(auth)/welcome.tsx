import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Polygon, Rect } from 'react-native-svg';
import {
  ArrowRight,
  BedDouble,
  Building2,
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
        height={36}
        viewBox="0 0 160 36"
        preserveAspectRatio="none"
        style={styles.cardSkyline}
        pointerEvents="none"
      >
        <Rect x="4" y="16" width="16" height="20" rx="1.5" fill={fillSecondary} opacity={0.65} />
        <Rect x="23" y="9" width="22" height="27" rx="1.5" fill={fillPrimary} opacity={0.48} />
        <Rect x="49" y="18" width="18" height="18" rx="1.5" fill={fillSecondary} opacity={0.7} />
        <Rect x="72" y="13" width="20" height="23" rx="1.5" fill={fillPrimary} opacity={0.42} />
        <Rect x="96" y="7" width="24" height="29" rx="1.5" fill={fillPrimary} opacity={0.55} />
        <Rect x="124" y="16" width="18" height="20" rx="1.5" fill={fillSecondary} opacity={0.7} />
        <Rect x="145" y="20" width="13" height="16" rx="1.5" fill={fillPrimary} opacity={0.4} />
      </Svg>
    );
  }

  return (
    <Svg
      width="100%"
      height={42}
      viewBox="0 0 160 42"
      preserveAspectRatio="none"
      style={styles.cardSkyline}
      pointerEvents="none"
    >
      <Polygon points="8,26 22,17 36,26" fill={fillPrimary} opacity={0.48} />
      <Rect x="11" y="26" width="22" height="16" fill={fillSecondary} opacity={0.65} />
      <Polygon points="44,21 64,10 84,21" fill={fillPrimary} opacity={0.6} />
      <Rect x="47" y="21" width="34" height="21" fill={fillPrimary} opacity={0.4} />
      <Rect x="54" y="26" width="6" height="6" rx="1" fill="#FFFFFF" opacity={0.7} />
      <Rect x="67" y="26" width="6" height="6" rx="1" fill="#FFFFFF" opacity={0.7} />
      <Polygon points="96,15 121,3 146,15" fill={fillPrimary} opacity={0.68} />
      <Rect x="100" y="15" width="42" height="27" fill={fillPrimary} opacity={0.46} />
      <Rect x="108" y="20" width="6" height="6" rx="1" fill="#FFFFFF" opacity={0.72} />
      <Rect x="118" y="20" width="6" height="6" rx="1" fill="#FFFFFF" opacity={0.72} />
      <Rect x="128" y="20" width="6" height="6" rx="1" fill="#FFFFFF" opacity={0.72} />
      <Rect x="116" y="31" width="10" height="11" rx="1" fill="#FFFFFF" opacity={0.6} />
    </Svg>
  );
}

export default function WelcomeRoleScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [selectedRole, setSelectedRole] = useState<SelectedRole>('TENANT');

  // Lightweight animation drivers for tactile card & CTA interactions
  const ownerScale = useRef(new Animated.Value(1)).current;
  const tenantScale = useRef(new Animated.Value(1.015)).current;
  const ownerCheckScale = useRef(new Animated.Value(0.6)).current;
  const tenantCheckScale = useRef(new Animated.Value(1)).current;
  const ctaScale = useRef(new Animated.Value(1)).current;
  const heroFade = useRef(new Animated.Value(0)).current;
  const heroSlide = useRef(new Animated.Value(10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(heroFade, {
        toValue: 1,
        duration: 360,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(heroSlide, {
        toValue: 0,
        duration: 360,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [heroFade, heroSlide]);

  useEffect(() => {
    const isOwner = selectedRole === 'OWNER';
    Animated.parallel([
      Animated.spring(ownerScale, {
        toValue: isOwner ? 1.015 : 1,
        friction: 7,
        tension: 120,
        useNativeDriver: true,
      }),
      Animated.spring(tenantScale, {
        toValue: !isOwner ? 1.015 : 1,
        friction: 7,
        tension: 120,
        useNativeDriver: true,
      }),
      Animated.spring(ownerCheckScale, {
        toValue: isOwner ? 1 : 0.6,
        friction: 6,
        tension: 140,
        useNativeDriver: true,
      }),
      Animated.spring(tenantCheckScale, {
        toValue: !isOwner ? 1 : 0.6,
        friction: 6,
        tension: 140,
        useNativeDriver: true,
      }),
    ]).start();
  }, [selectedRole, ownerScale, tenantScale, ownerCheckScale, tenantCheckScale]);

  const isCompact = width < 360;
  const isMedium = width >= 360 && width < 385;
  const logoWidth = isCompact ? 122 : isMedium ? 140 : 158;
  const logoHeight = isCompact ? 31 : isMedium ? 36 : 40;
  const buildingWidth = isCompact ? 146 : isMedium ? 172 : Math.min(Math.round(width * 0.49), 210);
  const buildingHeight = Math.round(buildingWidth * 0.67);
  const heroTitleSize = isCompact ? 19.5 : isMedium ? 22 : 24;
  const heroPaddingTop = insets.top + 14;

  const handleSelectRole = (role: SelectedRole) => {
    if (role === selectedRole) return;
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

  const animatePress = (driver: Animated.Value, toValue: number) => {
    Animated.spring(driver, {
      toValue,
      friction: 8,
      tension: 180,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.screen}>
      {/* Subtle Bottom Decorative Waves & City Skyline (low-opacity watermark) */}
      <View style={styles.bottomDecorWrapper} pointerEvents="none">
        <Svg width={width} height={86} viewBox="0 0 390 86" preserveAspectRatio="none">
          <Path
            d="M0,44 C95,20 185,64 295,42 C340,34 370,27 390,31 L390,86 L0,86 Z"
            fill="#F7F4FF"
            opacity={0.7}
          />
          <Path
            d="M0,58 C110,76 225,48 390,64 L390,86 L0,86 Z"
            fill="#EDE9FE"
            opacity={0.45}
          />
          <Rect x="202" y="52" width="13" height="34" rx="1" fill="#DDD6FE" opacity={0.32} />
          <Rect x="219" y="40" width="17" height="46" rx="1" fill="#C4B5FD" opacity={0.28} />
          <Rect x="240" y="47" width="21" height="39" rx="1" fill="#DDD6FE" opacity={0.34} />
          <Rect x="245" y="52" width="4" height="5" fill="#FFFFFF" opacity={0.5} />
          <Rect x="253" y="52" width="4" height="5" fill="#FFFFFF" opacity={0.5} />
          <Rect x="265" y="33" width="25" height="53" rx="1.5" fill="#C4B5FD" opacity={0.3} />
          <Rect x="271" y="40" width="5" height="5" fill="#FFFFFF" opacity={0.55} />
          <Rect x="280" y="40" width="5" height="5" fill="#FFFFFF" opacity={0.55} />
          <Rect x="271" y="49" width="5" height="5" fill="#FFFFFF" opacity={0.55} />
          <Rect x="280" y="49" width="5" height="5" fill="#FFFFFF" opacity={0.55} />
          <Rect x="294" y="44" width="19" height="42" rx="1" fill="#DDD6FE" opacity={0.34} />
          <Rect x="317" y="37" width="23" height="49" rx="1.5" fill="#C4B5FD" opacity={0.28} />
          <Rect x="323" y="44" width="4" height="5" fill="#FFFFFF" opacity={0.55} />
          <Rect x="331" y="44" width="4" height="5" fill="#FFFFFF" opacity={0.55} />
          <Rect x="344" y="50" width="17" height="36" rx="1" fill="#DDD6FE" opacity={0.32} />
          <Rect x="365" y="43" width="19" height="43" rx="1" fill="#C4B5FD" opacity={0.26} />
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
          style={[styles.hero, { paddingTop: heroPaddingTop }]}
        >
          <View style={styles.heroArcLeft} />

          <Image
            source={PG_BUILDING_IMAGE}
            style={[
              styles.heroBuildingImg,
              {
                top: heroPaddingTop - 12,
                width: buildingWidth,
                height: buildingHeight,
              },
            ]}
            resizeMode="contain"
            accessibilityLabel="Modern PG building illustration"
          />

          <View style={styles.heroTopRow}>
            <View style={[styles.logoPill, SHADOWS.elevated]}>
              <BrandLogo variant="horizontal" width={logoWidth} height={logoHeight} />
            </View>
          </View>

          <Animated.View
            style={[
              styles.heroTextBlock,
              {
                marginTop: isCompact ? 16 : 22,
                opacity: heroFade,
                transform: [{ translateY: heroSlide }],
              },
            ]}
          >
            <Text style={[styles.heroTitle, { fontSize: heroTitleSize }]}>
              Welcome to PGSathi
            </Text>
            <Text style={[styles.heroSubtitle, isCompact && { fontSize: 11.5 }]}>
              India&apos;s smart PG search &amp; management app
            </Text>
            <Svg width={128} height={9} viewBox="0 0 128 9" style={styles.goldSwoosh}>
              <Path
                d="M2,7 Q64,0 126,6 Q64,3.2 2,7 Z"
                fill="#f59e0b"
                opacity={0.92}
              />
            </Svg>
          </Animated.View>

          {/* Smooth Curved Wave Transition into White Content Section */}
          <View style={styles.heroWaveContainer} pointerEvents="none">
            <Svg width={width} height={54} viewBox="0 0 390 54" preserveAspectRatio="none">
              <Path
                d="M0,36 C85,18 165,42 260,24 C325,11 362,2 390,10 L390,54 L0,54 Z"
                fill="#DDD6FE"
                opacity={0.55}
              />
              <Path
                d="M0,22 C58,2 148,46 258,34 C324,27 362,16 390,22 L390,54 L0,54 Z"
                fill="#FFFFFF"
              />
            </Svg>
          </View>
        </LinearGradient>

        {/* Main White Content Container */}
        <View
          style={[
            styles.contentContainer,
            { paddingBottom: Math.max(insets.bottom, 16) + 46 },
          ]}
        >
          <View style={styles.contentInner}>
            {/* B. Role Selection Section */}
            <View style={styles.sectionBlock}>
              <View style={styles.accentBar} />
              <Text style={styles.sectionTitle}>How would you like to continue?</Text>

              <View style={styles.cardsRow}>
                {/* CARD 1 – PG Owner */}
                <Animated.View style={{ flex: 1, transform: [{ scale: ownerScale }] }}>
                  <Pressable
                    onPress={() => handleSelectRole('OWNER')}
                    onPressIn={() => animatePress(ownerScale, 0.975)}
                    onPressOut={() => animatePress(ownerScale, selectedRole === 'OWNER' ? 1.015 : 1)}
                    style={[
                      styles.roleCard,
                      selectedRole === 'OWNER' ? styles.roleCardActive : styles.roleCardIdle,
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
                          <Animated.View style={{ transform: [{ scale: ownerCheckScale }] }}>
                            <Check size={12} color="#FFFFFF" strokeWidth={3} />
                          </Animated.View>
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
                  </Pressable>
                </Animated.View>

                {/* CARD 2 – Tenants */}
                <Animated.View style={{ flex: 1, transform: [{ scale: tenantScale }] }}>
                  <Pressable
                    onPress={() => handleSelectRole('TENANT')}
                    onPressIn={() => animatePress(tenantScale, 0.975)}
                    onPressOut={() => animatePress(tenantScale, selectedRole === 'TENANT' ? 1.015 : 1)}
                    style={[
                      styles.roleCard,
                      selectedRole === 'TENANT' ? styles.roleCardActive : styles.roleCardIdle,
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
                          <Animated.View style={{ transform: [{ scale: tenantCheckScale }] }}>
                            <Check size={12} color="#FFFFFF" strokeWidth={3} />
                          </Animated.View>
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
                  </Pressable>
                </Animated.View>
              </View>

              {/* C. Trust Information Banner */}
              <View style={[styles.infoBanner, SHADOWS.card]}>
                <View style={styles.infoIconBadge}>
                  <ShieldCheck size={18} color={COLORS.primary[600]} />
                </View>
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
              <Animated.View style={[styles.ctaShadowWrap, SHADOWS.elevated, { transform: [{ scale: ctaScale }] }]}>
                <Pressable
                  onPress={handleContinue}
                  onPressIn={() => animatePress(ctaScale, 0.97)}
                  onPressOut={() => animatePress(ctaScale, 1)}
                  accessibilityRole="button"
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
                </Pressable>
              </Animated.View>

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
                  style={styles.linkTouch}
                  hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                >
                  <Text style={styles.linkText}>Manager Login</Text>
                </TouchableOpacity>
                <View style={styles.linkDot} />
                <TouchableOpacity
                  onPress={() => router.push('/(auth)/login?role=PARTNER')}
                  style={styles.linkTouch}
                  hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                >
                  <Text style={styles.linkText}>Partner Portal</Text>
                </TouchableOpacity>
                <View style={styles.linkDot} />
                <TouchableOpacity
                  onPress={() => router.push('/(auth)/login?role=TENANT')}
                  style={styles.linkTouch}
                  hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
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
    paddingBottom: 56,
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
    paddingVertical: 7.5,
    borderRadius: 999,
    alignSelf: 'flex-start',
    zIndex: 2,
  },
  heroBuildingImg: {
    position: 'absolute',
    right: -8,
    zIndex: 1,
  },
  heroTextBlock: {
    zIndex: 3,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 12.5,
    fontWeight: '500',
    color: '#F3EEFF',
    marginTop: 4,
    lineHeight: 18,
  },
  goldSwoosh: {
    marginTop: 7,
    marginLeft: 64,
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
    borderRadius: 22,
    padding: 16,
    paddingBottom: 40,
    minHeight: 184,
    overflow: 'hidden',
    position: 'relative',
  },
  roleCardActive: {
    backgroundColor: '#F7F4FF',
    borderWidth: 1.75,
    borderColor: COLORS.primary[600],
    shadowColor: '#6d28d9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 5,
  },
  roleCardIdle: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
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
    marginBottom: 5,
    letterSpacing: -0.2,
  },
  roleDesc: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.neutral[500],
    lineHeight: 17,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F4FF',
    borderWidth: 1,
    borderColor: '#E9E2FF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12.5,
  },
  infoIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoDivider: {
    width: 1.5,
    height: 24,
    backgroundColor: '#DDD6FE',
    marginHorizontal: 12,
    borderRadius: 1,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.neutral[700],
    lineHeight: 17.5,
  },
  bottomActions: {
    paddingTop: 18,
  },
  ctaShadowWrap: {
    borderRadius: 999,
  },
  primaryButton: {
    width: '100%',
    height: 54,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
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
    gap: 8,
    marginTop: 18,
  },
  linkTouch: {
    paddingHorizontal: 4,
    paddingVertical: 4,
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
  linkDot: {
    width: 3.5,
    height: 3.5,
    borderRadius: 1.75,
    backgroundColor: COLORS.neutral[300],
  },
});
