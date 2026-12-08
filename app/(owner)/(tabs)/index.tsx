import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Linking,
  Share,
  Modal,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../../../src/store/authStore';
import { useOwnerStore } from '../../../src/store/ownerStore';
import {
  TrendingUp,
  Users,
  Building2,
  Bell,
  LogOut,
  MessageSquare,
  MessageCircle,
  ChevronRight,
  Plus,
  ShieldCheck,
  AlertCircle,
  BedDouble,
  Receipt,
  Wallet,
  Gift,
  RefreshCw,
  MoreVertical,
  Share2,
  QrCode,
  UserPlus,
  Settings,
  X,
  BellRing,
  Check,
  MapPin,
  Clock,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { fetchOwnerAnalytics, fetchOwnerSubscription } from '../../../src/services/ownerService';
import { fetchNotifications } from '../../../src/services/listingService';
import { WEB_URL, buildWhatsAppUrl } from '../../../src/services/api';
import { BrandLogo, PropertySwitcher, Skeleton, StatusBadge } from '../../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../../src/theme/tokens';
import * as Haptics from 'expo-haptics';

export default function OwnerDashboard() {
  const { user, logout, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const { selectedListingId, setSelectedListingId, hydrated, hydrateSelectedListing } = useOwnerStore();

  useEffect(() => {
    if (!hydrated) hydrateSelectedListing();
  }, [hydrated, hydrateSelectedListing]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [skipProfileNudge, setSkipProfileNudge] = useState(false);

  const { data: analytics, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['owner-analytics', selectedListingId],
    queryFn: () => fetchOwnerAnalytics(selectedListingId),
    enabled: isAuthenticated,
  });

  const { data: subData, refetch: refetchSub } = useQuery({
    queryKey: ['owner-subscription'],
    queryFn: fetchOwnerSubscription,
    enabled: isAuthenticated,
  });

  const activeSub = subData?.currentSubscription;
  const isOnTrial = Boolean(subData?.isOnTrial || activeSub?.status === 'TRIAL');
  const trialDaysLeft = subData?.trialDaysLeft ?? subData?.trial?.daysLeft ?? 0;

  const { data: notifData } = useQuery({
    queryKey: ['notifications-badge'],
    queryFn: () => fetchNotifications(5),
    enabled: isAuthenticated,
  });

  const cc = analytics?.commandCenter;
  const listings = cc?.listings || [];
  const activeListing = useMemo(() => {
    if (selectedListingId) return listings.find((l: any) => l.id === selectedListingId) || listings[0];
    return listings[0];
  }, [listings, selectedListingId]);

  const unreadNotifs = notifData?.unreadCount || 0;
  const totalBeds = cc?.totalBeds || 0;
  const occupiedBeds = cc?.occupiedBeds || 0;
  const vacantBeds = cc?.vacantBeds ?? Math.max(0, totalBeds - occupiedBeds);
  const pendingRentCount = cc?.pendingRentTenants?.length || 0;
  const occupancyPct = cc?.occupancyPct ?? (totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0);

  const occupiedWidth = totalBeds > 0 ? Math.max(occupiedBeds > 0 ? 4 : 0, Math.round((occupiedBeds / totalBeds) * 100)) : 0;
  const pendingWidth = totalBeds > 0 && pendingRentCount > 0 ? Math.min(100 - occupiedWidth, Math.max(3, Math.round((pendingRentCount / totalBeds) * 100))) : 0;

  const isProfileIncomplete = !skipProfileNudge && (!user?.name || !user?.email);

  const handleLogout = async () => {
    setMenuOpen(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await logout();
    router.replace('/(auth)/welcome');
  };

  const handleNavigate = (path: string) => {
    setMenuOpen(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(path as any);
  };

  const handleSharePg = async () => {
    const title = activeListing?.title || 'our PG on PGSathi';
    const url = activeListing?.id ? `${WEB_URL}/pg/${activeListing.id}` : WEB_URL;
    await Share.share({
      message: `Check out ${title} on PG Sathi! View live rooms, vacant beds, rent & send a booking request directly: ${url}`,
    });
  };
  const activeShareUrl = activeListing?.id ? `${WEB_URL}/pg/${activeListing.id}` : WEB_URL;

  const sendWhatsAppReminder = (tenant: any) => {
    const cleanPhone = String(tenant.phone || '').replace(/\D/g, '');
    if (!cleanPhone) return;
    const msg = `Namaste ${tenant.name},\n\nFriendly reminder regarding your pending rent of ₹${(tenant.due || 0).toLocaleString('en-IN')} for ${cc?.forMonth || 'this month'} at ${tenant.listingTitle || 'your PG'}.\n\nPlease pay at the earliest and collect your digital receipt on PG Sathi.`;
    const waUrl = buildWhatsAppUrl(cleanPhone, msg);
    if (waUrl) Linking.openURL(waUrl);
  };

  const manageBaseId = activeListing?.id;

  const quickActionTiles = [
    {
      title: 'Residents',
      badge: `${occupiedBeds}`,
      icon: <Users size={18} color={COLORS.primary[600]} />,
      bg: 'bg-primary-50',
      route: '/(owner)/(tabs)/tenants',
    },
    {
      title: 'Rooms',
      badge: `${vacantBeds} free`,
      icon: <BedDouble size={18} color="#2563eb" />,
      bg: 'bg-blue-50',
      route: manageBaseId ? `/(owner)/manage/${manageBaseId}/rooms` : '/(owner)/(tabs)/listings',
    },
    {
      title: 'Invoices',
      badge: 'Bills',
      icon: <Receipt size={18} color={COLORS.success} />,
      bg: 'bg-green-50',
      route: manageBaseId ? `/(owner)/manage/${manageBaseId}/bills` : '/(owner)/(tabs)/listings',
    },
    {
      title: 'Payments',
      badge: `₹${Math.round((cc?.collectedRent || 0) / 1000)}k`,
      icon: <Wallet size={18} color={COLORS.primary[700]} />,
      bg: 'bg-primary-50',
      route: manageBaseId ? `/(owner)/manage/${manageBaseId}/payments` : '/(owner)/(tabs)/listings',
    },
    {
      title: 'P&L Reports',
      badge: 'Stats',
      icon: <TrendingUp size={18} color="#0891b2" />,
      bg: 'bg-cyan-50',
      route: manageBaseId ? `/(owner)/manage/${manageBaseId}/reports` : '/(owner)/analytics',
    },
    {
      title: 'Reminders',
      badge: pendingRentCount > 0 ? `${pendingRentCount} due` : 'Paid',
      icon: <BellRing size={18} color={COLORS.warning} />,
      bg: 'bg-amber-50',
      route: manageBaseId ? `/(owner)/manage/${manageBaseId}/reminders` : '/(owner)/(tabs)/tenants',
    },
    {
      title: 'Enquiries',
      badge: `${analytics?.stats?.leads30 || 0} leads`,
      icon: <MessageSquare size={18} color={COLORS.secondary} />,
      bg: 'bg-orange-50',
      route: '/(owner)/(tabs)/leads',
    },
    {
      title: 'Complaints',
      badge: `${cc?.openIssues || 0} open`,
      icon: <AlertCircle size={18} color={COLORS.error} />,
      bg: 'bg-red-50',
      route: '/(owner)/complaints',
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      {/* Single-Row Sleek Top Navbar */}
      <View className="bg-white border-b border-neutral-100 px-3.5 py-2.5">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center flex-1 pr-2">
            <View className="mr-2.5">
              <BrandLogo variant="icon" width={38} height={38} />
            </View>
            <View className="flex-1">
              <PropertySwitcher variant="headerTitle" />
            </View>
          </View>

          <View className="flex-row items-center gap-1.5">
            <TouchableOpacity
              onPress={() => handleNavigate('/(owner)/add-pg')}
              className="px-2.5 h-8 rounded-full bg-primary-50 border border-primary-200 flex-row items-center gap-1"
            >
              <Plus size={12} color={COLORS.primary[700]} />
              <Text className="text-[11px] font-extrabold text-primary-700">Add PG</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleNavigate('/(owner)/notifications')}
              className="w-8 h-8 rounded-full bg-neutral-100 items-center justify-center relative"
            >
              <Bell size={16} color={COLORS.neutral[700]} />
              {unreadNotifs > 0 && (
                <View className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-red-500 rounded-full items-center justify-center">
                  <Text className="text-[8px] text-white font-bold">{unreadNotifs}</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setMenuOpen(true)}
              className="w-8 h-8 rounded-full bg-neutral-100 items-center justify-center"
            >
              <MoreVertical size={16} color={COLORS.neutral[800]} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1 px-3.5 pt-3"
        contentContainerStyle={{ paddingBottom: 112 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); refetchSub(); }} />}
      >
        {/* Free Trial / Subscription Status Strip */}
        {subData && (isOnTrial || !activeSub || (activeSub?.plan?.price ?? 0) === 0) ? (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => handleNavigate('/(owner)/subscription')}
            className={`rounded-2xl p-3 mb-2.5 border flex-row items-center justify-between ${
              isOnTrial ? 'bg-orange-50 border-orange-200' : 'bg-amber-50 border-amber-200'
            }`}
            style={SHADOWS.card}
          >
            <View className="flex-row items-center flex-1 pr-2">
              <View className={`w-8 h-8 rounded-xl items-center justify-center mr-2.5 ${isOnTrial ? 'bg-orange-100' : 'bg-amber-100'}`}>
                <Clock size={15} color="#c2410c" />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-black text-orange-950">
                  {isOnTrial
                    ? `15-Day Free Trial • ${trialDaysLeft} ${trialDaysLeft === 1 ? 'Day' : 'Days'} Left`
                    : 'No Active Paid Plan'}
                </Text>
                <Text className="text-[10.5px] text-orange-800 mt-0.5" numberOfLines={1}>
                  {isOnTrial
                    ? 'Full PG Manager unlocked at ₹0 • Upgrade anytime'
                    : 'View plans to unlock multiple PGs & full CRM'}
                </Text>
              </View>
            </View>
            <View className="bg-orange-600 px-2.5 py-1.5 rounded-full flex-row items-center gap-0.5">
              <Text className="text-[10.5px] font-extrabold text-white">Plans</Text>
              <ChevronRight size={12} color="#fff" />
            </View>
          </TouchableOpacity>
        ) : activeSub?.plan?.name ? (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => handleNavigate('/(owner)/subscription')}
            className="bg-emerald-50 border border-emerald-200 rounded-2xl px-3 py-2 mb-2.5 flex-row items-center justify-between"
          >
            <View className="flex-row items-center gap-2 flex-1 pr-2">
              <ShieldCheck size={14} color="#15803d" />
              <Text className="text-[11px] font-bold text-emerald-900" numberOfLines={1}>
                {activeSub.plan.name} Plan Active · {activeSub.billingCycle}
              </Text>
            </View>
            <Text className="text-[11px] font-extrabold text-emerald-700">Manage →</Text>
          </TouchableOpacity>
        ) : null}

        {/* Profile Completion Nudge */}
        {isProfileIncomplete && (
          <View className="bg-white rounded-2xl p-3 mb-2.5 border border-neutral-200/80 flex-row items-center" style={SHADOWS.card}>
            <View className="w-9 h-9 rounded-xl bg-primary-50 items-center justify-center mr-3 border border-primary-100">
              <ShieldCheck size={18} color={COLORS.primary[600]} />
            </View>
            <View className="flex-1 pr-2">
              <Text className="text-[13px] font-black text-neutral-900">Complete your profile</Text>
              <Text className="text-[11px] text-neutral-500 mt-0.5" numberOfLines={1}>Add name &amp; email so residents recognise your PG.</Text>
            </View>
            <View className="flex-row items-center gap-2">
              <TouchableOpacity onPress={() => setSkipProfileNudge(true)}>
                <Text className="text-[11px] font-bold text-neutral-400">Skip</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleNavigate('/(owner)/(tabs)/profile')}
                className="bg-primary-600 px-3 py-1.5 rounded-xl"
              >
                <Text className="text-[11px] font-bold text-white">Setup</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Bed Overview Hero Card matching Reference Screenshot */}
        {isLoading ? (
          <View className="bg-white rounded-2xl p-3.5 mb-2.5 border border-neutral-200/80" style={SHADOWS.card}>
            <Skeleton width="50%" height={16} style={{ marginBottom: 10 }} />
            <Skeleton width="100%" height={10} borderRadius={8} style={{ marginBottom: 12 }} />
            <Skeleton width="100%" height={40} borderRadius={10} />
          </View>
        ) : (
          <TouchableOpacity
            activeOpacity={0.92}
            onPress={() => handleNavigate(manageBaseId ? `/(owner)/manage/${manageBaseId}/rooms` : '/(owner)/add-pg')}
            className="bg-white rounded-2xl p-3.5 mb-2.5 border border-neutral-200/80"
            style={SHADOWS.card}
          >
            <View className="flex-row items-center justify-between mb-1">
              <Text className="text-xs font-bold text-neutral-500">Bed Overview</Text>
              <View className="bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                <Text className="text-[10px] font-bold text-green-700">{occupancyPct}% filled</Text>
              </View>
            </View>

            <View className="flex-row items-baseline gap-1.5 mb-2.5">
              <Text className="text-2xl font-black text-neutral-900">{totalBeds}</Text>
              <Text className="text-xs font-semibold text-neutral-500">total beds</Text>
            </View>

            {/* Proportional Occupancy Track */}
            <View className="h-2 bg-green-500 rounded-full overflow-hidden flex-row mb-3">
              {occupiedWidth > 0 && (
                <View className="h-full bg-primary-600" style={{ width: `${occupiedWidth}%` }} />
              )}
              {pendingWidth > 0 && (
                <View className="h-full bg-amber-500" style={{ width: `${pendingWidth}%` }} />
              )}
            </View>

            <View className="flex-row items-center">
              <View className="flex-1 items-center">
                <Text className="text-lg font-black text-primary-700">{occupiedBeds}</Text>
                <View className="flex-row items-center gap-1">
                  <View className="w-1.5 h-1.5 rounded-sm bg-primary-600" />
                  <Text className="text-[10px] font-semibold text-neutral-500">Occupied</Text>
                </View>
              </View>

              <View className="w-px h-6 bg-neutral-200" />

              <View className="flex-1 items-center">
                <Text className="text-lg font-black text-amber-600">{pendingRentCount}</Text>
                <View className="flex-row items-center gap-1">
                  <View className="w-1.5 h-1.5 rounded-sm bg-amber-500" />
                  <Text className="text-[10px] font-semibold text-neutral-500">Rent Due</Text>
                </View>
              </View>

              <View className="w-px h-6 bg-neutral-200" />

              <View className="flex-1 items-center">
                <Text className="text-lg font-black text-green-600">{vacantBeds}</Text>
                <View className="flex-row items-center gap-1">
                  <View className="w-1.5 h-1.5 rounded-sm bg-green-600" />
                  <Text className="text-[10px] font-semibold text-neutral-500">Available</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Compact Revenue Snapshot Strip */}
        {cc && (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => handleNavigate(manageBaseId ? `/(owner)/manage/${manageBaseId}/reports` : '/(owner)/analytics')}
            className="mb-2.5 rounded-2xl overflow-hidden"
            style={SHADOWS.elevated}
          >
            <LinearGradient
              colors={[...GRADIENTS.primary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ paddingHorizontal: 14, paddingVertical: 12 }}
            >
              <View className="flex-row items-center justify-between">
                <Text className="text-[10px] font-bold uppercase tracking-wider text-primary-100">
                  {cc.forMonth || 'THIS MONTH'} · COLLECTED ({cc.collectionPct ?? 0}%)
                </Text>
                <ChevronRight size={14} color="#fff" />
              </View>
              <Text className="text-2xl font-black text-white mt-0.5">
                ₹{(cc.collectedRent || 0).toLocaleString('en-IN')}
              </Text>
              <View className="flex-row items-center justify-between mt-2.5 pt-2 border-t border-white/15">
                <View>
                  <Text className="text-[10px] text-primary-100">Expected</Text>
                  <Text className="text-xs font-extrabold text-white">₹{(cc.expectedRent || 0).toLocaleString('en-IN')}</Text>
                </View>
                <View>
                  <Text className="text-[10px] text-primary-100">Expenses</Text>
                  <Text className="text-xs font-extrabold text-white">₹{(cc.monthExpense || 0).toLocaleString('en-IN')}</Text>
                </View>
                <View className="items-end">
                  <Text className="text-[10px] text-primary-100">Net Cashflow</Text>
                  <Text className="text-xs font-extrabold text-green-300">₹{(cc.netProfit || 0).toLocaleString('en-IN')}</Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Compact Fill Beds Faster Card */}
        {listings.length > 0 ? (
          <View className="bg-white rounded-2xl p-3.5 mb-3 border border-neutral-200/80 flex-row items-center justify-between" style={SHADOWS.card}>
            <View className="flex-1 pr-3">
              <Text className="text-sm font-black text-neutral-900">Fill beds faster</Text>
              <Text className="text-[11px] text-neutral-500 mt-0.5 leading-4" numberOfLines={2}>
                Share QR or PG link so prospects book directly.
              </Text>
              <View className="flex-row items-center gap-2 mt-2.5">
                <TouchableOpacity
                  onPress={() => setQrModalOpen(true)}
                  className="bg-primary-600 px-3 py-1.5 rounded-full flex-row items-center gap-1"
                >
                  <QrCode size={12} color="#fff" />
                  <Text className="text-white text-[11px] font-bold">Show QR</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSharePg}
                  className="bg-primary-50 border border-primary-100 px-3 py-1.5 rounded-full flex-row items-center gap-1"
                >
                  <Share2 size={11} color={COLORS.primary[700]} />
                  <Text className="text-primary-700 text-[11px] font-bold">Share</Text>
                </TouchableOpacity>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setQrModalOpen(true)}
              className="w-14 h-14 rounded-xl bg-primary-50 border border-primary-100 items-center justify-center"
            >
              <QrCode size={26} color={COLORS.primary[600]} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            onPress={() => handleNavigate('/(owner)/add-pg')}
            className="bg-white rounded-2xl p-3.5 mb-3 border border-primary-200 flex-row items-center justify-between"
            style={SHADOWS.card}
          >
            <View className="flex-1 pr-3">
              <Text className="text-sm font-black text-neutral-900">List Your First PG</Text>
              <Text className="text-[11px] text-neutral-500 mt-0.5">Set up rooms, beds, rent billing &amp; start receiving leads.</Text>
            </View>
            <View className="bg-primary-600 px-3.5 py-2 rounded-xl flex-row items-center gap-1">
              <Plus size={14} color="#fff" />
              <Text className="text-white font-bold text-xs">Add PG</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Compact Quick Actions 4x2 Icon Grid */}
        <View className="flex-row justify-between items-center mb-2 px-0.5">
          <Text className="text-[13px] font-black text-neutral-900">Quick Actions</Text>
          {manageBaseId && (
            <TouchableOpacity onPress={() => handleNavigate(`/(owner)/manage/${manageBaseId}`)}>
              <Text className="text-[11px] font-bold text-primary-600">All 17 Tools →</Text>
            </TouchableOpacity>
          )}
        </View>
        <View className="bg-white rounded-2xl p-2.5 mb-3 border border-neutral-200/80 flex-row flex-wrap justify-between" style={SHADOWS.card}>
          {quickActionTiles.map((tile, idx) => (
            <TouchableOpacity
              key={tile.title}
              activeOpacity={0.8}
              onPress={() => handleNavigate(tile.route)}
              className={`w-[24%] items-center py-2 px-1 rounded-xl ${idx < 4 ? 'mb-1.5' : ''}`}
            >
              <View className={`w-10 h-10 rounded-xl ${tile.bg} items-center justify-center mb-1`}>
                {tile.icon}
              </View>
              <Text className="text-[11px] font-bold text-neutral-900 text-center" numberOfLines={1}>
                {tile.title}
              </Text>
              <Text className="text-[9.5px] font-semibold text-neutral-400 text-center mt-0.5" numberOfLines={1}>
                {tile.badge}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Compact Pending Rent List with 1-Click WhatsApp Reminder */}
        {cc?.pendingRentTenants && cc.pendingRentTenants.length > 0 && (
          <View className="mb-3">
            <View className="flex-row justify-between items-center mb-1.5 px-0.5">
              <Text className="text-[13px] font-black text-neutral-900">
                Pending Rent ({cc.pendingRentTenants.length})
              </Text>
              <Text className="text-[11px] font-bold text-orange-600">
                ₹{(cc.pendingRent || 0).toLocaleString('en-IN')} due
              </Text>
            </View>
            <View className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden" style={SHADOWS.card}>
              {cc.pendingRentTenants.slice(0, 4).map((t: any, idx: number) => (
                <View
                  key={t.id}
                  className={`px-3 py-2.5 flex-row items-center justify-between ${
                    idx < Math.min(cc.pendingRentTenants.length, 4) - 1 ? 'border-b border-neutral-100' : ''
                  }`}
                >
                  <View className="flex-row items-center flex-1 pr-2">
                    <View className="w-8 h-8 rounded-full bg-orange-50 border border-orange-200 items-center justify-center mr-2.5">
                      <Text className="text-xs font-black text-orange-700">
                        {(t.name || 'T').charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text className="font-bold text-neutral-900 text-xs" numberOfLines={1}>{t.name}</Text>
                      <Text className="text-[10.5px] text-neutral-500" numberOfLines={1}>
                        {t.listingTitle} · Due ₹{t.due.toLocaleString('en-IN')}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => sendWhatsAppReminder(t)}
                    className="bg-green-50 border border-green-200 px-2.5 py-1 rounded-full flex-row items-center gap-1"
                  >
                    <MessageCircle size={12} color={COLORS.success} />
                    <Text className="text-[10.5px] font-bold text-green-700">Remind</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Compact & Structured Your Properties Section */}
        {cc?.perPgRows && cc.perPgRows.length > 0 && (
          <View className="mb-4">
            <View className="flex-row justify-between items-center mb-2 px-0.5">
              <Text className="text-[13px] font-black text-neutral-900">
                Your Properties ({cc.perPgRows.length})
              </Text>
              <TouchableOpacity onPress={() => handleNavigate('/(owner)/(tabs)/listings')}>
                <Text className="text-[11px] font-bold text-primary-600">View All →</Text>
              </TouchableOpacity>
            </View>

            {cc.perPgRows.map((pg: any) => {
              const hasMultiple = cc.perPgRows.length > 1;
              const isSelected = selectedListingId === pg.id;
              return (
                <View
                  key={pg.id}
                  className={`bg-white rounded-2xl p-3.5 mb-2.5 border ${
                    hasMultiple && isSelected ? 'border-primary-300' : 'border-neutral-200/80'
                  }`}
                  style={SHADOWS.card}
                >
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => handleNavigate(`/(owner)/manage/${pg.id}`)}
                  >
                    {/* Header Row: Soft Icon + Title & Location + Status Pill */}
                    <View className="flex-row items-center justify-between mb-2.5">
                      <View className="flex-row items-center flex-1 pr-2">
                        <View className="w-9 h-9 rounded-xl bg-primary-50 border border-primary-100 items-center justify-center mr-2.5">
                          <Building2 size={16} color={COLORS.primary[700]} />
                        </View>
                        <View className="flex-1">
                          <View className="flex-row items-center gap-1.5">
                            <Text className="font-black text-neutral-900 text-sm" numberOfLines={1}>
                              {pg.title}
                            </Text>
                            {hasMultiple && isSelected && (
                              <View className="w-2 h-2 rounded-full bg-emerald-500" />
                            )}
                          </View>
                          <View className="flex-row items-center gap-1 mt-0.5">
                            {pg.city ? (
                              <View className="flex-row items-center gap-0.5">
                                <MapPin size={10} color={COLORS.neutral[400]} />
                                <Text className="text-[11px] font-medium text-neutral-500" numberOfLines={1}>
                                  {pg.city}
                                </Text>
                              </View>
                            ) : null}
                            <Text className="text-[11px] font-medium text-neutral-400">
                              {pg.city ? '· ' : ''}{pg.leads || 0} leads{(pg.issues || 0) > 0 ? ` · ${pg.issues} open` : ''}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <StatusBadge label={pg.status} />
                    </View>

                    {/* Clean 3-Metric Row + Thin Occupancy Track */}
                    <View className="bg-neutral-50/90 rounded-xl px-3 py-2 border border-neutral-100">
                      <View className="flex-row items-center justify-between mb-1.5">
                        <View className="flex-1">
                          <Text className="text-[10px] font-semibold text-neutral-400">Occupancy</Text>
                          <Text className="text-xs font-black text-neutral-900">
                            {pg.occupied}/{pg.beds} beds ({pg.occupancyPct}%)
                          </Text>
                        </View>
                        <View className="items-end mr-3">
                          <Text className="text-[10px] font-semibold text-neutral-400">Collected</Text>
                          <Text className="text-xs font-extrabold text-green-700">
                            ₹{(pg.collected || 0).toLocaleString('en-IN')}
                          </Text>
                        </View>
                        <View className="items-end">
                          <Text className="text-[10px] font-semibold text-neutral-400">Due</Text>
                          <Text className={`text-xs font-extrabold ${(pg.pending || 0) > 0 ? 'text-orange-600' : 'text-neutral-500'}`}>
                            {(pg.pending || 0) > 0 ? `₹${pg.pending.toLocaleString('en-IN')}` : '₹0'}
                          </Text>
                        </View>
                      </View>
                      <View className="h-1.5 bg-neutral-200 rounded-full overflow-hidden">
                        <View
                          className="h-full bg-primary-600 rounded-full"
                          style={{ width: `${Math.min(100, Math.max(pg.occupied > 0 ? 4 : 0, pg.occupancyPct || 0))}%` }}
                        />
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* Clean Action Footer */}
                  <View className="flex-row items-center justify-between mt-2.5 pt-2.5 border-t border-neutral-100">
                    {hasMultiple ? (
                      <TouchableOpacity
                        onPress={() => setSelectedListingId(isSelected ? undefined : pg.id)}
                        className={`px-3 py-1.5 rounded-full flex-row items-center gap-1 border ${
                          isSelected ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                        }`}
                      >
                        {isSelected && <Check size={11} color="#fff" />}
                        <Text className={`text-[11px] font-bold ${isSelected ? 'text-white' : 'text-neutral-700'}`}>
                          {isSelected ? 'Active' : 'Switch PG'}
                        </Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        onPress={() => handleNavigate(`/(owner)/edit-pg?listingId=${pg.id}`)}
                        className="px-3 py-1.5 rounded-full bg-neutral-50 border border-neutral-200"
                      >
                        <Text className="text-[11px] font-bold text-neutral-700">Edit PG</Text>
                      </TouchableOpacity>
                    )}

                    <View className="flex-row items-center gap-2">
                      <TouchableOpacity
                        onPress={() => handleNavigate(`/(owner)/manage/${pg.id}/rooms`)}
                        className="px-3 py-1.5 rounded-full bg-neutral-50 border border-neutral-200"
                      >
                        <Text className="text-[11px] font-bold text-neutral-700">Rooms</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleNavigate(`/(owner)/manage/${pg.id}`)}
                        className="px-3.5 py-1.5 rounded-full bg-primary-600 flex-row items-center gap-1"
                      >
                        <Text className="text-[11px] font-bold text-white">Manage</Text>
                        <ChevronRight size={12} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Floating Green "+ New Resident" CTA Pill matching Reference Screenshot 30 */}
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() =>
          handleNavigate(manageBaseId ? `/(owner)/manage/${manageBaseId}/add-tenant` : '/(owner)/add-pg')
        }
        style={SHADOWS.elevated}
        className="absolute bottom-3.5 right-4 bg-emerald-600 px-4 py-2.5 rounded-2xl flex-row items-center gap-1.5"
      >
        <UserPlus size={16} color="#fff" />
        <Text className="text-white font-black text-xs">
          {manageBaseId ? 'New Resident' : 'Add First PG'}
        </Text>
      </TouchableOpacity>

      {/* PG Share QR Modal */}
      <Modal visible={qrModalOpen} transparent animationType="slide" onRequestClose={() => setQrModalOpen(false)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 pb-8 items-center">
            <View className="w-10 h-1 bg-neutral-200 rounded-full mb-4" />
            <View className="w-full flex-row items-center justify-between mb-3">
              <View className="flex-1 pr-2">
                <Text className="text-lg font-black text-neutral-900" numberOfLines={1}>
                  {activeListing?.title || 'PG Sathi Listing'}
                </Text>
                <Text className="text-xs text-neutral-500">Residents can scan to check rooms & request a bed</Text>
              </View>
              <TouchableOpacity onPress={() => setQrModalOpen(false)} className="w-9 h-9 bg-neutral-100 rounded-full items-center justify-center">
                <X size={18} color={COLORS.neutral[700]} />
              </TouchableOpacity>
            </View>

            <View className="bg-primary-50/50 border border-primary-100 rounded-3xl p-5 my-2 items-center">
              <Image
                source={{ uri: `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(activeShareUrl)}` }}
                style={{ width: 200, height: 200 }}
                resizeMode="contain"
              />
              <View className="mt-3 flex-row items-center gap-2">
                {activeListing?.id ? (
                  <View className="bg-white border border-primary-200 px-2.5 py-1 rounded-full">
                    <Text className="text-[10px] font-black text-primary-700">PG ID #{activeListing.id}</Text>
                  </View>
                ) : null}
                <View className="bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                  <Text className="text-[10px] font-bold text-emerald-700">
                    {vacantBeds} bed{vacantBeds === 1 ? '' : 's'} vacant
                  </Text>
                </View>
              </View>
            </View>

            <Text className="text-xs text-neutral-500 text-center mb-4" numberOfLines={1}>
              {activeShareUrl}
            </Text>

            <View className="flex-row gap-2.5 w-full mb-2.5">
              <TouchableOpacity
                onPress={handleSharePg}
                className="flex-1 bg-primary-600 py-3 rounded-2xl flex-row items-center justify-center gap-1.5"
              >
                <Share2 size={15} color="#fff" />
                <Text className="text-white font-bold text-xs">Share QR Link</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setQrModalOpen(false);
                  Linking.openURL(activeShareUrl);
                }}
                className="flex-1 bg-neutral-900 py-3 rounded-2xl items-center justify-center"
              >
                <Text className="text-white font-bold text-xs">Open Scanned Page</Text>
              </TouchableOpacity>
            </View>
            {manageBaseId && (
              <TouchableOpacity
                onPress={() => {
                  setQrModalOpen(false);
                  handleNavigate(`/(owner)/manage/${manageBaseId}/rooms`);
                }}
                className="w-full bg-neutral-100 py-3 rounded-2xl items-center justify-center"
              >
                <Text className="text-neutral-800 font-bold text-xs">Manage Rooms &amp; Vacant Beds</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>

      {/* 3-Dot Overflow Menu Modal matching Reference Screenshot 50 */}
      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setMenuOpen(false)}
          className="flex-1 bg-black/25 justify-start items-end pt-16 pr-5"
        >
          <View className="bg-white rounded-2xl w-52 border border-neutral-200 overflow-hidden" style={SHADOWS.elevated}>
            <TouchableOpacity
              onPress={() => {
                setMenuOpen(false);
                refetch();
              }}
              className="flex-row items-center px-4 py-3 border-b border-neutral-100 gap-3"
            >
              <RefreshCw size={16} color={COLORS.neutral[700]} />
              <Text className="text-xs font-bold text-neutral-900">Refresh Data</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleNavigate('/(owner)/refer')}
              className="flex-row items-center px-4 py-3 border-b border-neutral-100 gap-3"
            >
              <Gift size={16} color={COLORS.primary[600]} />
              <Text className="text-xs font-bold text-neutral-900">Refer &amp; Earn</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleNavigate('/(owner)/add-pg')}
              className="flex-row items-center px-4 py-3 border-b border-neutral-100 gap-3"
            >
              <Building2 size={16} color={COLORS.primary[700]} />
              <Text className="text-xs font-bold text-neutral-900">Add Branch / PG</Text>
            </TouchableOpacity>

            {manageBaseId && (
              <TouchableOpacity
                onPress={() => handleNavigate(`/(owner)/edit-pg?listingId=${manageBaseId}`)}
                className="flex-row items-center px-4 py-3 border-b border-neutral-100 gap-3"
              >
                <Settings size={16} color={COLORS.neutral[700]} />
                <Text className="text-xs font-bold text-neutral-900">Edit PG Profile</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={handleLogout}
              className="flex-row items-center px-4 py-3 gap-3"
            >
              <LogOut size={16} color={COLORS.error} />
              <Text className="text-xs font-bold text-red-600">Sign Out</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setMenuOpen(false)}
              className="bg-neutral-50 py-2 items-center border-t border-neutral-100"
            >
              <X size={15} color={COLORS.neutral[500]} />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}
