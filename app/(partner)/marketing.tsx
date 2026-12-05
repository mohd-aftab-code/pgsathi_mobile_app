import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Share,
  Linking,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Share2, MessageCircle, Megaphone, MousePointerClick, Users, BadgeCheck, IndianRupee } from 'lucide-react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchPartnerDashboard } from '../../src/services/partnerService';
import { useAuthStore } from '../../src/store/authStore';
import { ScreenHeader } from '../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../src/theme/tokens';

const TEMPLATES = [
  {
    id: 'owner-hi',
    label: 'Single PG Owner (Hindi)',
    audience: 'Jinke 1–2 PG hain',
    body: (link: string) =>
      `Namaste 🙏\n\nMain PGSathi se hoon — PG owners ke liye ek zero-brokerage platform hai. Aapka PG online list hoga, tenants seedha aapko contact karenge, aur rent/tenant manage karne ke liye free CRM bhi milta hai.\n\nKoi brokerage nahi, koi commission nahi.\n\nYahan se register kar lijiye (2 minute lagenge):\n${link}\n\nKoi doubt ho toh call kar lijiye.`,
  },
  {
    id: 'owner-en',
    label: 'Single PG Owner (English)',
    audience: 'For English-first owners',
    body: (link: string) =>
      `Hello 👋\n\nI'm reaching out from PGSathi — a zero-brokerage platform for PG owners. You get your PG listed online, tenants contact you directly, and a free CRM to manage rent, tenants and complaints.\n\nNo brokerage. No commission on your rent.\n\nRegister here (takes 2 minutes):\n${link}\n\nHappy to walk you through it on a call.`,
  },
  {
    id: 'chain',
    label: 'Hostel / PG Chain',
    audience: '5+ properties',
    body: (link: string) =>
      `Namaste 🙏\n\nAapke jitne PG/hostel hain, unn sabko ek hi dashboard se manage kar sakte hain — tenants, rent collection, complaints, staff, expenses, sab ek jagah. Saath me har property ki listing bhi live rahegi.\n\nMulti-property owners ke liye ye sabse zyada kaam ka hai.\n\nDetails aur registration:\n${link}\n\nDemo dikha doon?`,
  },
  {
    id: 'followup',
    label: 'Follow-up Nudge',
    audience: 'Jinhone abhi tak register nahi kiya',
    body: (link: string) =>
      `Namaste 🙏\n\nPichli baar PGSathi ke baare me baat hui thi. Registration abhi bhi free hai aur 2 minute ka kaam hai — link yahan hai:\n${link}\n\nAgar koi sawaal ho toh bata dijiye, main help kar dunga.`,
  },
] as const;

export default function PartnerMarketingScreen() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [selectedTpl, setSelectedTpl] = useState<string>(TEMPLATES[0].id);

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['partner-dashboard'],
    queryFn: fetchPartnerDashboard,
    enabled: isAuthenticated,
  });

  const partner = data?.partner;
  const stats = data?.stats;
  const referralLink = partner?.referralLink || `https://pgsathi.in/r/${partner?.partnerCode || ''}`;
  const current = TEMPLATES.find((t) => t.id === selectedTpl) ?? TEMPLATES[0];
  const pitchMessage = current.body(referralLink);

  const handleShareMessage = async (msg: string) => {
    await Share.share({ message: msg });
  };

  const handleWhatsApp = (msg: string) => {
    Linking.openURL(`https://wa.me/?text=${encodeURIComponent(msg)}`);
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Marketing & Pitch Kit" subtitle="Share your link & WhatsApp templates" />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-5 pt-4"
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <LinearGradient
            colors={[...GRADIENTS.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ borderRadius: 24, padding: 20, marginBottom: 18, ...SHADOWS.elevated }}
          >
            <View className="flex-row items-center gap-2 mb-1">
              <Megaphone size={18} color="#fff" />
              <Text className="text-primary-100 font-bold text-xs uppercase tracking-wider">Your Partner Referral Link</Text>
            </View>
            <Text className="text-white font-black text-base mb-3" numberOfLines={1}>{referralLink}</Text>
            <View className="flex-row gap-2.5">
              <TouchableOpacity
                onPress={() => handleShareMessage(`List and manage your PG with zero brokerage on PGSathi: ${referralLink}`)}
                className="flex-1 bg-white py-2.5 rounded-xl flex-row items-center justify-center gap-1.5"
              >
                <Share2 size={14} color={COLORS.primary[700]} />
                <Text className="text-primary-700 font-bold text-xs">Share Link</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleWhatsApp(`List and manage your PG with zero brokerage on PGSathi: ${referralLink}`)}
                className="flex-1 bg-green-600 py-2.5 rounded-xl flex-row items-center justify-center gap-1.5"
              >
                <MessageCircle size={14} color="#fff" />
                <Text className="text-white font-bold text-xs">WhatsApp</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>

          {/* Conversion Funnel */}
          <View className="flex-row gap-2.5 mb-5">
            <View className="flex-1 bg-white rounded-2xl p-3 border border-neutral-200/80 items-center" style={SHADOWS.card}>
              <MousePointerClick size={16} color={COLORS.primary[600]} />
              <Text className="text-base font-black text-neutral-900 mt-1">{stats?.clicks ?? 0}</Text>
              <Text className="text-[10px] text-neutral-500 font-bold">Clicks</Text>
            </View>
            <View className="flex-1 bg-white rounded-2xl p-3 border border-neutral-200/80 items-center" style={SHADOWS.card}>
              <Users size={16} color="#2563eb" />
              <Text className="text-base font-black text-neutral-900 mt-1">{stats?.signups ?? stats?.totalOwners ?? 0}</Text>
              <Text className="text-[10px] text-neutral-500 font-bold">Owners</Text>
            </View>
            <View className="flex-1 bg-white rounded-2xl p-3 border border-neutral-200/80 items-center" style={SHADOWS.card}>
              <BadgeCheck size={16} color={COLORS.success} />
              <Text className="text-base font-black text-neutral-900 mt-1">{stats?.paidPlanPgs ?? 0}</Text>
              <Text className="text-[10px] text-neutral-500 font-bold">Paid</Text>
            </View>
            <View className="flex-1 bg-white rounded-2xl p-3 border border-neutral-200/80 items-center" style={SHADOWS.card}>
              <IndianRupee size={16} color={COLORS.secondary} />
              <Text className="text-base font-black text-neutral-900 mt-1">₹{stats?.netEarnings ?? 0}</Text>
              <Text className="text-[10px] text-neutral-500 font-bold">Earned</Text>
            </View>
          </View>

          <Text className="text-base font-black text-neutral-900 mb-2.5">WhatsApp Pitch Templates</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
            {TEMPLATES.map((t) => (
              <TouchableOpacity
                key={t.id}
                onPress={() => setSelectedTpl(t.id)}
                className={`mr-2 px-3.5 py-2 rounded-xl border ${
                  selectedTpl === t.id ? 'bg-primary-600 border-primary-600' : 'bg-white border-neutral-200'
                }`}
              >
                <Text className={`text-xs font-bold ${selectedTpl === t.id ? 'text-white' : 'text-neutral-700'}`}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View className="bg-white rounded-3xl p-5 border border-neutral-200/80" style={SHADOWS.card}>
            <Text className="text-[11px] font-bold text-primary-600 uppercase tracking-wider mb-2">{current.audience}</Text>
            <Text className="text-xs text-neutral-700 leading-5 mb-5">{pitchMessage}</Text>
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => handleWhatsApp(pitchMessage)}
                className="flex-1 bg-green-600 py-3 rounded-xl flex-row items-center justify-center gap-1.5"
              >
                <MessageCircle size={15} color="#fff" />
                <Text className="text-white font-bold text-xs">Send on WhatsApp</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleShareMessage(pitchMessage)}
                className="flex-1 bg-neutral-900 py-3 rounded-xl flex-row items-center justify-center gap-1.5"
              >
                <Share2 size={15} color="#fff" />
                <Text className="text-white font-bold text-xs">Share Text</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
