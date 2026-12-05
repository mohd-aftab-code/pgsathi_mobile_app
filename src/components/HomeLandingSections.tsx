import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Search,
  CheckCircle2,
  PhoneCall,
  IndianRupee,
  ShieldCheck,
  Home,
  Clock,
  Star,
  Handshake,
  Building2,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Sparkles,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { COLORS, SHADOWS } from '../theme/tokens';

interface HomeLandingSectionsProps {
  isAuthenticated: boolean;
  userRole?: string;
}

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Search & Filter',
    desc: 'Pick your city, budget, gender preference & amenities like AC, WiFi and home-style food.',
    icon: Search,
    bg: 'bg-primary-50',
    color: COLORS.primary[700],
  },
  {
    step: '02',
    title: 'Compare Verified PGs',
    desc: 'Browse genuine photos, transparent security deposit rules, curfew timings & real tenant reviews.',
    icon: CheckCircle2,
    bg: 'bg-emerald-50',
    color: '#059669',
  },
  {
    step: '03',
    title: 'Connect Directly (0% Fee)',
    desc: 'Call, WhatsApp or schedule a free visit directly with the PG owner — zero brokerage.',
    icon: PhoneCall,
    bg: 'bg-amber-50',
    color: '#d97706',
  },
];

const TRUST_FEATURES = [
  {
    title: '100% Zero Brokerage',
    desc: 'Save up to a month’s rent. Connect directly with verified PG owners.',
    icon: IndianRupee,
    bg: 'bg-green-50',
    color: '#16a34a',
  },
  {
    title: 'Verified Listings Only',
    desc: 'Every PG goes through address, pricing & photo checks for genuine listings.',
    icon: ShieldCheck,
    bg: 'bg-blue-50',
    color: '#2563eb',
  },
  {
    title: 'Premium Amenities',
    desc: 'AC, high-speed WiFi, nutritious mess meals & housekeeping options.',
    icon: Home,
    bg: 'bg-orange-50',
    color: '#ea580c',
  },
  {
    title: 'Instant Connection',
    desc: 'Quick visit booking & 1-tap owner WhatsApp with zero middleman delays.',
    icon: Clock,
    bg: 'bg-purple-50',
    color: '#7c3aed',
  },
];

const TESTIMONIALS = [
  {
    id: 1,
    name: 'Rahul Sharma',
    role: 'Engineering Student',
    image: 'https://i.pravatar.cc/150?img=11',
    text: 'Found an amazing PG near my college within 2 hours of searching. No brokerage fees! Saved almost ₹8,000.',
  },
  {
    id: 2,
    name: 'Priya Patel',
    role: 'IT Professional',
    image: 'https://i.pravatar.cc/150?img=5',
    text: 'Verified badges gave me peace of mind. The PG looked exactly like the photos. Highly recommend PGSathi.',
  },
  {
    id: 3,
    name: 'Vikram Singh',
    role: 'PG Owner',
    image: 'https://i.pravatar.cc/150?img=68',
    text: 'Since listing on PGSathi, my occupancy is at 100% and monthly rent tracking happens automatically.',
  },
];

const FAQS = [
  {
    q: 'Does PGSathi charge any brokerage fee from tenants?',
    a: 'No. PGSathi is 100% brokerage-free for students and working professionals. You contact PG owners directly without paying any commission.',
  },
  {
    q: 'How are PGs verified on PGSathi?',
    a: 'Every listed PG undergoes ownership, location pincode, pricing and house-rule checks before going live so you see accurate availability.',
  },
  {
    q: 'Can I book a physical PG visit before paying rent?',
    a: 'Yes! Open any PG listing and tap "Visit" or call/WhatsApp the owner directly to inspect rooms and food before booking.',
  },
  {
    q: 'How do PG Owners & Partners use this app?',
    a: 'PG Owners can list PGs free, manage rooms/beds, auto-generate rent bills and KYC. Partners can refer owners and track recurring payouts.',
  },
];

export const HomeLandingSections: React.FC<HomeLandingSectionsProps> = ({
  isAuthenticated,
  userRole,
}) => {
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <View className="pb-10">
      {/* 1. How It Works */}
      <View className="px-5 pt-4 pb-6">
        <View className="self-start px-3 py-1 rounded-full bg-primary-100 mb-2">
          <Text className="text-[10px] font-extrabold uppercase tracking-wider text-primary-700">
            Simple 3-Step Process
          </Text>
        </View>
        <Text className="text-xl font-black text-neutral-900 mb-1">How PGSathi Works</Text>
        <Text className="text-xs text-neutral-500 mb-4">
          Book your ideal PG accommodation in minutes without brokers.
        </Text>

        <View className="gap-3">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <View
                key={item.step}
                className="bg-white rounded-2xl p-4 border border-neutral-200/80 flex-row items-start"
                style={SHADOWS.card}
              >
                <View className={`w-11 h-11 rounded-2xl ${item.bg} items-center justify-center mr-3.5`}>
                  <Icon size={20} color={item.color} />
                </View>
                <View className="flex-1">
                  <Text className="text-[10px] font-black text-primary-600 uppercase tracking-widest">
                    Step {item.step}
                  </Text>
                  <Text className="text-sm font-black text-neutral-900 mt-0.5 mb-1">{item.title}</Text>
                  <Text className="text-xs text-neutral-500 leading-5">{item.desc}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* 2. Why Choose PGSathi (Trust Section) */}
      <LinearGradient colors={['#faf8ff', '#ffffff']} style={{ paddingHorizontal: 20, paddingVertical: 20 }}>
        <View className="self-start px-3 py-1 rounded-full bg-primary-100 mb-2">
          <Text className="text-[10px] font-extrabold uppercase tracking-wider text-primary-700">
            Why Choose PGSathi?
          </Text>
        </View>
        <Text className="text-xl font-black text-neutral-900 mb-4">
          Finding a PG is Now <Text className="text-primary-600">Smart & Free</Text>
        </Text>

        <View className="flex-row flex-wrap justify-between">
          {TRUST_FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <View
                key={f.title}
                className="w-[48.5%] bg-white rounded-2xl p-4 mb-3 border border-neutral-200/80"
                style={SHADOWS.card}
              >
                <View className={`w-10 h-10 rounded-xl ${f.bg} items-center justify-center mb-2.5`}>
                  <Icon size={18} color={f.color} />
                </View>
                <Text className="text-xs font-black text-neutral-900 mb-1">{f.title}</Text>
                <Text className="text-[11px] text-neutral-500 leading-4">{f.desc}</Text>
              </View>
            );
          })}
        </View>
      </LinearGradient>

      {/* 3. Software Showcase for PG Owners */}
      <View className="px-5 py-4">
        <View className="bg-neutral-900 rounded-3xl p-5" style={SHADOWS.elevated}>
          <View className="self-start flex-row items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full mb-3 border border-white/15">
            <Sparkles size={12} color="#c4b5fd" />
            <Text className="text-[10px] font-bold uppercase tracking-wider text-primary-200">
              All-In-One PG ERP
            </Text>
          </View>
          <Text className="text-xl font-black text-white leading-7 mb-2">
            Own a PG or Hostel? Manage Tenants Like a Pro
          </Text>
          <Text className="text-xs text-neutral-300 leading-5 mb-4">
            Auto rent billing, WhatsApp dues reminders, digital Aadhaar KYC, mess menu & expense P&L in one app.
          </Text>
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() =>
              router.push(
                isAuthenticated && userRole === 'OWNER' ? '/(owner)' : '/(auth)/register'
              )
            }
            className="bg-white py-3.5 rounded-xl flex-row items-center justify-center gap-2"
          >
            <Building2 size={16} color={COLORS.primary[700]} />
            <Text className="text-neutral-900 font-black text-sm">
              {isAuthenticated && userRole === 'OWNER' ? 'Open Owner Console' : 'List Your PG Free'}
            </Text>
            <ArrowRight size={15} color={COLORS.neutral[900]} />
          </TouchableOpacity>
        </View>
      </View>

      {/* 4. Partner Banner */}
      <View className="px-5 py-3">
        <LinearGradient
          colors={[COLORS.primary[600], '#7c3aed']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, padding: 20, ...SHADOWS.elevated }}
        >
          <View className="self-start flex-row items-center gap-1.5 bg-white/20 px-3 py-1 rounded-full mb-2.5 border border-white/25">
            <Handshake size={13} color="#fff" />
            <Text className="text-white text-[10px] font-bold uppercase tracking-wider">Partner Program</Text>
          </View>
          <Text className="text-lg font-black text-white leading-6 mb-1.5">
            Know a PG Owner? Refer Them & Earn Money!
          </Text>
          <Text className="text-xs text-white/90 leading-5 mb-4">
            Earn recurring commissions every time your referred PG owner upgrades. Zero investment required.
          </Text>
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() =>
              router.push(
                isAuthenticated && userRole === 'PARTNER'
                  ? '/(partner)'
                  : isAuthenticated
                  ? '/(tenant)/refer'
                  : '/(auth)/register'
              )
            }
            className="bg-white py-3 rounded-xl flex-row items-center justify-center gap-2"
          >
            <Text className="text-primary-700 font-black text-sm">Become a Partner</Text>
            <ArrowRight size={15} color={COLORS.primary[700]} />
          </TouchableOpacity>
        </LinearGradient>
      </View>

      {/* 5. Testimonials (Dark Purple Band matching web) */}
      <View className="bg-[#1e0a3c] py-6 mt-3">
        <View className="px-5 mb-4">
          <Text className="text-[10px] font-black uppercase tracking-widest text-primary-300 mb-1">
            Real Stories
          </Text>
          <Text className="text-xl font-black text-white">Loved by Tenants & Owners</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20 }}
        >
          {TESTIMONIALS.map((t) => (
            <View
              key={t.id}
              className="w-72 bg-white/10 border border-white/15 rounded-2xl p-4 mr-3"
            >
              <View className="flex-row gap-1 mb-2.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={13} color="#fbbf24" fill="#fbbf24" />
                ))}
              </View>
              <Text className="text-xs text-primary-50 leading-5 mb-4">"{t.text}"</Text>
              <View className="flex-row items-center gap-2.5 pt-3 border-t border-white/10">
                <Image source={{ uri: t.image }} className="w-9 h-9 rounded-full" />
                <View>
                  <Text className="text-xs font-bold text-white">{t.name}</Text>
                  <Text className="text-[11px] text-primary-300">{t.role}</Text>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* 6. Interactive FAQ Accordion */}
      <View className="px-5 pt-6 pb-2">
        <Text className="text-xl font-black text-neutral-900 mb-1">Frequently Asked Questions</Text>
        <Text className="text-xs text-neutral-500 mb-4">Quick answers before you book your stay.</Text>

        <View className="gap-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <TouchableOpacity
                key={item.q}
                activeOpacity={0.85}
                onPress={() => setOpenFaq(isOpen ? null : idx)}
                className="bg-white rounded-2xl p-4 border border-neutral-200/80"
                style={SHADOWS.card}
              >
                <View className="flex-row items-center justify-between">
                  <Text className="text-xs font-extrabold text-neutral-900 flex-1 pr-3">{item.q}</Text>
                  {isOpen ? (
                    <ChevronUp size={16} color={COLORS.primary[600]} />
                  ) : (
                    <ChevronDown size={16} color={COLORS.neutral[400]} />
                  )}
                </View>
                {isOpen && (
                  <Text className="text-xs text-neutral-600 leading-5 mt-2.5 pt-2.5 border-t border-neutral-100">
                    {item.a}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};
