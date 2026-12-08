import { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, Easing, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../src/store/authStore';
import { BrandLogo } from '../src/components';
import { GRADIENTS } from '../src/theme/tokens';

export default function LaunchSplashScreen() {
  const router = useRouter();
  const { isAuthenticated, isHydrated, user } = useAuthStore();
  const [animFinished, setAnimFinished] = useState(false);

  const scaleAnim = useRef(new Animated.Value(0.65)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const textSlideAnim = useRef(new Animated.Value(18)).current;
  const textOpacityAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.85)).current;
  const pulseOpacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 480,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(250),
        Animated.parallel([
          Animated.timing(textSlideAnim, {
            toValue: 0,
            duration: 450,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(textOpacityAnim, {
            toValue: 1,
            duration: 450,
            useNativeDriver: true,
          }),
        ]),
      ]),
      Animated.loop(
        Animated.parallel([
          Animated.timing(pulseAnim, {
            toValue: 1.38,
            duration: 1200,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(pulseOpacity, {
            toValue: 0,
            duration: 1200,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ])
      ),
    ]).start();

    const timer = setTimeout(() => {
      setAnimFinished(true);
    }, 1350);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isHydrated || !animFinished) return;

    if (!isAuthenticated || !user) {
      router.replace('/(auth)/welcome');
      return;
    }

    if (user.mustChangePassword) {
      router.replace('/(auth)/change-password');
      return;
    }

    if (user.isManager || user.role === 'MANAGER') {
      router.replace('/(manager)');
    } else if (user.role === 'OWNER') {
      router.replace('/(owner)');
    } else if (user.role === 'PARTNER') {
      router.replace('/(partner)');
    } else {
      router.replace('/(tenant)');
    }
  }, [isHydrated, animFinished, isAuthenticated, user, router]);

  return (
    <LinearGradient
      colors={GRADIENTS.primary}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 }}
    >
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View
          style={{
            position: 'absolute',
            width: 148,
            height: 148,
            borderRadius: 74,
            backgroundColor: '#7c3aed',
            transform: [{ scale: pulseAnim }],
            opacity: pulseOpacity,
          }}
        />
        <Animated.View
          style={{
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
            backgroundColor: '#ffffff',
            borderRadius: 34,
            padding: 20,
            shadowColor: '#000',
            shadowOpacity: 0.25,
            shadowRadius: 24,
            shadowOffset: { width: 0, height: 10 },
            elevation: 12,
          }}
        >
          <BrandLogo variant="stacked" width={118} height={96} />
        </Animated.View>
      </View>

      <Animated.View
        style={{
          marginTop: 26,
          alignItems: 'center',
          transform: [{ translateY: textSlideAnim }],
          opacity: textOpacityAnim,
        }}
      >
        <Text style={splashStyles.brandTitle}>PGSathi</Text>
        <Text style={splashStyles.brandTag}>FIND &amp; MANAGE SMARTER PGS</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const splashStyles = StyleSheet.create({
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  brandTag: {
    color: '#DDD6FE',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginTop: 6,
  },
});
