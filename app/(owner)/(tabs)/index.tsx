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
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { fetchOwnerAnalytics } from '../../../src/services/ownerService';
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
    router.replace('/(auth)/login');
  };

  const handleNavigate = (path: string) => {
    setMenuOpen(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push(path as any);
  };

  const handleSharePg = async () => {
    const title = activeListing?.title || 'our PG on PGSathi';
    const url = activeListing?.slug ? `${WEB_URL}/pg/${activeListing.slug}` : WEB_URL;
    await Share.share({
      message: `Check out ${title} on PG Sathi! View rooms, amenities & book beds directly: ${url}`,
    });
  };
  const activeShareUrl = activeListing?.slug ? `${WEB_URL}/pg/${activeListing.slug}` : WEB_URL;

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
      subtitle: `${occupiedBeds} active stays`,
      icon: <Users size={20} color={COLORS.primary[600]} />,
      bg: 'bg-primary-50',
      route: '/(owner)/(tabs)/tenants',
    },
    {
      title: 'Rooms & Beds',
      subtitle: `${vacantBeds} beds free`,
      icon: <BedDouble size={20} color="#2563eb" />,
      bg: 'bg-blue-50',
      route: manageBaseId ? `/(owner)/manage/${manageBaseId}/rooms` : '/(owner)/(tabs)/listings',
    },
    {
      title: 'Invoices & Bills',
      subtitle: 'Auto rent bills',
      icon: <Receipt size={20} color={COLORS.success} />,
      bg: 'bg-green-50',
      route: manageBaseId ? `/(owner)/manage/${manageBaseId}/bills` : '/(owner)/(tabs)/listings',
    },
    {
      title: 'Revenue & P&L',
      subtitle: `Net ₹${(cc?.netProfit || 0).toLocaleString('en-IN')}`,
      icon: <TrendingUp size={20} color="#0891b2" />,
      bg: 'bg-cyan-50',
      route: manageBaseId ? `/(owner)/manage/${manageBaseId}/reports` : '/(owner)/analytics',
    },
    {
      title: 'Payments',
      subtitle: `₹${(cc?.collectedRent || 0).toLocaleString('en-IN')} collected`,
      icon: <Wallet size={20} color={COLORS.primary[700]} />,
      bg: 'bg-primary-50',
      route: manageBaseId ? `/(owner)/manage/${manageBaseId}/payments` : '/(owner)/(tabs)/listings',
    },
    {
      title: 'Rent Reminders',
      subtitle: `${pendingRentCount} due now`,
      icon: <BellRing size={20} color={COLORS.warning} />,
      bg: 'bg-amber-50',
      route: manageBaseId ? `/(owner)/manage/${manageBaseId}/reminders` : '/(owner)/(tabs)/tenants',
    },
    {
      title: 'Enquiries',
      subtitle: `${analytics?.stats?.leads30 || 0} in 30d`,
      icon: <MessageSquare size={20} color={COLORS.secondary} />,
      bg: 'bg-orange-50',
      route: '/(owner)/(tabs)/leads',
    },
    {
      title: 'Complaints',
      subtitle: `${cc?.openIssues || 0} open issues`,
      icon: <AlertCircle size={20} color={COLORS.error} />,
      bg: 'bg-red-50',
      route: '/(owner)/complaints',
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      {/* Top Bar preserving PG Sathi Logo + Owner PG Switcher + Utilities */}
      <View className="bg-white border-b border-neutral-200/80 px-5 pt-3 pb-3">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center flex-1 pr-2">
            <View className="mr-2.5">
              <BrandLogo variant="icon" width={36} height={36} />
            </View>
            <View className="flex-1">
            <PropertySwitcher variant="headerTitle" />
          </View>

          </View>

          <View className="flex-row items-center gap-1.5">
            <TouchableOpacity
              onPress={() => handleNavigate('/(owner)/refer')}
              className="w-9 h-9 rounded-full bg-primary-50 items-center justify-center border border-primary-100"
            >
              <Gift size={17} color={COLORS.primary[600]} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleNavigate('/(owner)/notifications')}
              className="w-9 h-9 rounded-full bg-neutral-100 items-center justify-center relative"
            >
              <Bell size={17} color={COLORS.neutral[700]} />
              {unreadNotifs > 0 && (
                <View className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full items-center justify-center">
                  <Text className="text-[9px] text-white font-bold">{unreadNotifs}</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => refetch()}
              className="w-9 h-9 rounded-full bg-neutral-100 items-center justify-center"
            >
              <RefreshCw size={16} color={COLORS.neutral[700]} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setMenuOpen(true)}
              className="w-9 h-9 rounded-full bg-neutral-100 items-center justify-center"
            >
              <MoreVertical size={17} color={COLORS.neutral[800]} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Property Switcher Pills */}
        {listings.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3">
            <TouchableOpacity
              onPress={() => setSelectedListingId(undefined)}
              className={`px-3.5 py-1.5 rounded-full mr-2 border ${
                !selectedListingId ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
              }`}
            >
              <Text className={`text-xs font-bold ${!selectedListingId ? 'text-white' : 'text-neutral-600'}`}>
                All PGs ({listings.length})
              </Text>
            </TouchableOpacity>
            {listings.map((l: any) => (
              <TouchableOpacity
                key={l.id}
                onPress={() => setSelectedListingId(l.id)}
                className={`px-3.5 py-1.5 rounded-full mr-2 border ${
                  selectedListingId === l.id ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                }`}
              >
                <Text
                  className={`text-xs font-bold ${selectedListingId === l.id ? 'text-white' : 'text-neutral-600'}`}
                  numberOfLines={1}
                >
                  {l.title}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      <ScrollView
        className="flex-1 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
      >
        {/* Profile Completion Nudge */}
        {isProfileIncomplete && (
          <View className="bg-white rounded-3xl p-4 mb-4 border border-neutral-200/80 flex-row items-center" style={SHADOWS.card}>
            <View className="w-11 h-11 rounded-2xl bg-primary-50 items-center justify-center mr-3.5 border border-primary-100">
              <ShieldCheck size={22} color={COLORS.primary[600]} />
            </View>
            <View className="flex-1 pr-2">
              <Text className="text-sm font-black text-neutral-900">Complete your profile</Text>
              <Text className="text-xs text-neutral-500 mt-0.5">Add your name & email so residents recognise your PG.</Text>
              <View className="flex-row items-center justify-end gap-3 mt-2.5">
                <TouchableOpacity onPress={() => setSkipProfileNudge(true)}>
                  <Text className="text-xs font-bold text-neutral-500">Skip</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleNavigate('/(owner)/(tabs)/profile')}
                  className="bg-primary-600 px-4 py-1.5 rounded-xl"
                >
                  <Text className="text-xs font-bold text-white">Complete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Bed Overview Hero Card matching Reference Screenshot 30 */}
        {isLoading ? (
          <View className="bg-white rounded-3xl p-5 mb-4 border border-neutral-200/80" style={SHADOWS.card}>
            <Skeleton width="50%" height={18} style={{ marginBottom: 12 }} />
            <Skeleton width="100%" height={14} borderRadius={8} style={{ marginBottom: 16 }} />
            <Skeleton width="100%" height={48} borderRadius={12} />
          </View>
        ) : (
          <TouchableOpacity
            activeOpacity={0.92}
            onPress={() => handleNavigate(manageBaseId ? `/(owner)/manage/${manageBaseId}/rooms` : '/(owner)/add-pg')}
            className="bg-white rounded-3xl p-5 mb-4 border border-neutral-200/80"
            style={SHADOWS.card}
          >
            <View className="flex-row items-center justify-between mb-1.5">
              <Text className="text-xs font-bold text-neutral-500">Bed Overview</Text>
              <View className="bg-green-50 border border-green-200 px-2.5 py-0.5 rounded-full">
                <Text className="text-[11px] font-bold text-green-700">{occupancyPct}% filled</Text>
              </View>
            </View>

            <View className="flex-row items-baseline gap-2 mb-3.5">
              <Text className="text-3xl font-black text-neutral-900">{totalBeds}</Text>
              <Text className="text-xs font-semibold text-neutral-500">total beds</Text>
            </View>

            {/* Proportional Occupancy Track */}
            <View className="h-2.5 bg-green-500 rounded-full overflow-hidden flex-row mb-4">
              {occupiedWidth > 0 && (
                <View className="h-full bg-primary-600" style={{ width: `${occupiedWidth}%` }} />
              )}
              {pendingWidth > 0 && (
                <View className="h-full bg-amber-500" style={{ width: `${pendingWidth}%` }} />
              )}
            </View>

            <View className="flex-row items-center">
              <View className="flex-1 items-center">
                <Text className="text-xl font-black text-primary-700">{occupiedBeds}</Text>
                <View className="flex-row items-center gap-1 mt-0.5">
                  <View className="w-2 h-2 rounded-sm bg-primary-600" />
                  <Text className="text-[11px] font-semibold text-neutral-500">Occupied</Text>
                </View>
              </View>

              <View className="w-px h-8 bg-neutral-200" />

              <View className="flex-1 items-center">
                <Text className="text-xl font-black text-amber-600">{pendingRentCount}</Text>
                <View className="flex-row items-center gap-1 mt-0.5">
                  <View className="w-2 h-2 rounded-sm bg-amber-500" />
                  <Text className="text-[11px] font-semibold text-neutral-500">Rent Due</Text>
                </View>
              </View>

              <View className="w-px h-8 bg-neutral-200" />

              <View className="flex-1 items-center">
                <Text className="text-xl font-black text-green-600">{vacantBeds}</Text>
                <View className="flex-row items-center gap-1 mt-0.5">
                  <View className="w-2 h-2 rounded-sm bg-green-600" />
                  <Text className="text-[11px] font-semibold text-neutral-500">Available</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Revenue Snapshot Strip matching Reference Financial Hero */}
        {cc && (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => handleNavigate(manageBaseId ? `/(owner)/manage/${manageBaseId}/reports` : '/(owner)/analytics')}
            className="mb-4 rounded-3xl overflow-hidden"
            style={SHADOWS.elevated}
          >
            <LinearGradient
              colors={[...GRADIENTS.primary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ padding: 18 }}
            >
              <View className="flex-row items-center justify-between mb-1">
                <Text className="text-[10px] font-bold uppercase tracking-widest text-primary-100">
                  {cc.forMonth || 'THIS MONTH'} · RENT COLLECTED ({cc.collectionPct ?? 0}%)
                </Text>
                <ChevronRight size={16} color="#fff" />
              </View>
              <Text className="text-3xl font-black text-white">
                ₹{(cc.collectedRent || 0).toLocaleString('en-IN')}
              </Text>
              <View className="flex-row items-center gap-4 mt-3 pt-3 border-t border-white/15">
                <View>
                  <Text className="text-[10px] text-primary-100">Expected Rent</Text>
                  <Text className="text-xs font-extrabold text-white">₹{(cc.expectedRent || 0).toLocaleString('en-IN')}</Text>
                </View>
                <View>
                  <Text className="text-[10px] text-primary-100">Expenses</Text>
                  <Text className="text-xs font-extrabold text-white">₹{(cc.monthExpense || 0).toLocaleString('en-IN')}</Text>
                </View>
                <View>
                  <Text className="text-[10px] text-primary-100">Net Cashflow</Text>
                  <Text className="text-xs font-extrabold text-green-300">₹{(cc.netProfit || 0).toLocaleString('en-IN')}</Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Fill Beds Faster Card */}
        {listings.length > 0 ? (
          <View className="bg-white rounded-3xl p-5 mb-5 border border-neutral-200/80 flex-row items-center justify-between" style={SHADOWS.card}>
            <View className="flex-1 pr-4">
              <Text className="text-base font-black text-neutral-900">Fill beds faster</Text>
              <Text className="text-xs text-neutral-500 mt-1 leading-4">
                Share your PG Sathi page link with prospects to get direct bed bookings.
              </Text>
              <View className="flex-row items-center gap-2.5 mt-3.5">
                <TouchableOpacity
                  onPress={() => setQrModalOpen(true)}
                  className="bg-primary-600 px-3.5 py-2 rounded-full flex-row items-center gap-1.5"
                >
                  <QrCode size={13} color="#fff" />
                  <Text className="text-white text-xs font-bold">Show QR</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSharePg}
                  className="bg-primary-50 border border-primary-100 px-3 py-2 rounded-full flex-row items-center gap-1"
                >
                  <Share2 size={12} color={COLORS.primary[700]} />
                  <Text className="text-primary-700 text-xs font-bold">Share</Text>
                </TouchableOpacity>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setQrModalOpen(true)}
              className="w-16 h-16 rounded-2xl bg-primary-50 border border-primary-100 items-center justify-center"
            >
              <QrCode size={32} color={COLORS.primary[600]} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            onPress={() => handleNavigate('/(owner)/add-pg')}
            className="bg-white rounded-3xl p-5 mb-5 border border-primary-200 flex-row items-center justify-between"
            style={SHADOWS.card}
          >
            <View className="flex-1 pr-3">
              <Text className="text-base font-black text-neutral-900">List Your First PG</Text>
              <Text className="text-xs text-neutral-500 mt-1">Set up rooms, beds, rent billing & start receiving leads.</Text>
            </View>
            <View className="bg-primary-600 px-4 py-2.5 rounded-xl flex-row items-center gap-1">
              <Plus size={15} color="#fff" />
              <Text className="text-white font-bold text-xs">Add PG</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Quick Actions 2-Column Grid */}
        <View className="flex-row justify-between items-center mb-3 px-1">
          <Text className="text-base font-black text-neutral-900">Quick Actions</Text>
          {manageBaseId && (
            <TouchableOpacity onPress={() => handleNavigate(`/(owner)/manage/${manageBaseId}`)}>
              <Text className="text-xs font-bold text-primary-600">All 17 Tools →</Text>
            </TouchableOpacity>
          )}
        </View>
        <View className="flex-row flex-wrap justify-between mb-3">
          {quickActionTiles.map((tile) => (
            <TouchableOpacity
              key={tile.title}
              activeOpacity={0.85}
              onPress={() => handleNavigate(tile.route)}
              className="w-[48%] bg-white rounded-2xl p-3.5 mb-3 border border-neutral-200/80 flex-row items-center"
              style={SHADOWS.card}
            >
              <View className={`w-10 h-10 rounded-xl ${tile.bg} items-center justify-center mr-3`}>
                {tile.icon}
              </View>
              <View className="flex-1">
                <Text className="text-xs font-black text-neutral-900" numberOfLines={1}>{tile.title}</Text>
                <Text className="text-[11px] font-medium text-neutral-500 mt-0.5" numberOfLines={1}>{tile.subtitle}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Pending Rent List with 1-Click WhatsApp Reminder */}
        {cc?.pendingRentTenants && cc.pendingRentTenants.length > 0 && (
          <View className="mb-5">
            <View className="flex-row justify-between items-center mb-2.5 px-1">
              <Text className="text-base font-black text-neutral-900">
                Pending Rent ({cc.pendingRentTenants.length})
              </Text>
              <Text className="text-xs font-bold text-orange-600">
                ₹{(cc.pendingRent || 0).toLocaleString('en-IN')} due
              </Text>
            </View>
            <View className="bg-white rounded-3xl border border-neutral-200/80 overflow-hidden" style={SHADOWS.card}>
              {cc.pendingRentTenants.slice(0, 5).map((t: any, idx: number) => (
                <View
                  key={t.id}
                  className={`p-3.5 flex-row items-center justify-between ${
                    idx < Math.min(cc.pendingRentTenants.length, 5) - 1 ? 'border-b border-neutral-100' : ''
                  }`}
                >
                  <View className="flex-1 pr-2">
                    <Text className="font-bold text-neutral-900 text-sm" numberOfLines={1}>{t.name}</Text>
                    <Text className="text-[11px] text-neutral-500" numberOfLines={1}>
                      {t.listingTitle} · Due ₹{t.due.toLocaleString('en-IN')}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => sendWhatsAppReminder(t)}
                    className="bg-green-50 border border-green-200 px-3 py-1.5 rounded-xl flex-row items-center gap-1"
                  >
                    <MessageCircle size={13} color={COLORS.success} />
                    <Text className="text-[11px] font-bold text-green-700">Remind</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Properties Summary */}
        {cc?.perPgRows && cc.perPgRows.length > 0 && (
          <View className="mb-6">
            <View className="flex-row justify-between items-center mb-2.5 px-1">
              <Text className="text-base font-black text-neutral-900">Your Properties</Text>
              <TouchableOpacity onPress={() => handleNavigate('/(owner)/(tabs)/listings')}>
                <Text className="text-xs font-bold text-primary-600">View All →</Text>
              </TouchableOpacity>
            </View>
            {cc.perPgRows.slice(0, 4).map((pg: any) => {
              const isSelected = selectedListingId === pg.id;
              return (
                <View
                  key={pg.id}
                  className={`bg-white rounded-2xl p-4 mb-2.5 border ${
                    isSelected ? 'border-primary-600 bg-primary-50/20' : 'border-neutral-200/80'
                  }`}
                  style={SHADOWS.card}
                >
                  <TouchableOpacity onPress={() => handleNavigate(`/(owner)/manage/${pg.id}`)}>
                    <View className="flex-row justify-between items-center mb-2">
                      <Text className="font-extrabold text-neutral-900 text-sm flex-1 pr-2" numberOfLines={1}>
                        {pg.title}
                      </Text>
                      <StatusBadge label={pg.status} />
                    </View>
                    <View className="flex-row justify-between items-center pt-2 border-t border-neutral-100">
                      <Text className="text-xs text-neutral-500 font-semibold">
                        Beds: <Text className="text-neutral-900 font-bold">{pg.occupied}/{pg.beds}</Text> ({pg.occupancyPct}%)
                      </Text>
                      <Text className="text-xs text-neutral-500 font-semibold">
                        Collected: <Text className="text-green-700 font-bold">₹{pg.collected.toLocaleString('en-IN')}</Text>
                      </Text>
                    </View>
                  </TouchableOpacity>
                  <View className="flex-row items-center gap-2 mt-3 pt-2.5 border-t border-neutral-100">
                    <TouchableOpacity
                      onPress={() => setSelectedListingId(isSelected ? undefined : pg.id)}
                      className={`flex-1 py-2 rounded-xl items-center border ${
                        isSelected ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                      }`}
                    >
                      <Text className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-neutral-700'}`}>
                        {isSelected ? 'Active Property' : 'Switch to PG'}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleNavigate(`/(owner)/manage/${pg.id}`)}
                      className="flex-1 py-2 rounded-xl items-center bg-primary-50 border border-primary-200"
                    >
                      <Text className="text-xs font-bold text-primary-700">Manage PG →</Text>
                    </TouchableOpacity>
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
        className="absolute bottom-5 right-5 bg-emerald-600 px-5 py-3.5 rounded-2xl flex-row items-center gap-2"
      >
        <UserPlus size={18} color="#fff" />
        <Text className="text-white font-black text-sm">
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

            <View className="bg-primary-50/50 border border-primary-100 rounded-3xl p-5 my-3 items-center">
              <Image
                source={{ uri: `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(activeShareUrl)}` }}
                style={{ width: 200, height: 200 }}
                resizeMode="contain"
              />
            </View>

            <Text className="text-xs text-neutral-500 text-center mb-4" numberOfLines={1}>
              {activeShareUrl}
            </Text>

            <View className="flex-row gap-3 w-full">
              <TouchableOpacity
                onPress={handleSharePg}
                className="flex-1 bg-primary-600 py-3.5 rounded-2xl flex-row items-center justify-center gap-2"
              >
                <Share2 size={16} color="#fff" />
                <Text className="text-white font-bold text-sm">Share Link</Text>
              </TouchableOpacity>
              {manageBaseId && (
                <TouchableOpacity
                  onPress={() => {
                    setQrModalOpen(false);
                    handleNavigate(`/(owner)/manage/${manageBaseId}/rooms`);
                  }}
                  className="flex-1 bg-neutral-100 py-3.5 rounded-2xl items-center justify-center"
                >
                  <Text className="text-neutral-800 font-bold text-sm">View Rooms</Text>
                </TouchableOpacity>
              )}
            </View>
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
              onPress={() => handleNavigate('/(owner)/add-pg')}
              className="flex-row items-center px-4 py-3.5 border-b border-neutral-100 gap-3"
            >
              <Building2 size={17} color={COLORS.primary[700]} />
              <Text className="text-sm font-bold text-neutral-900">Add Branch / PG</Text>
            </TouchableOpacity>

            {manageBaseId && (
              <TouchableOpacity
                onPress={() => handleNavigate(`/(owner)/edit-pg?listingId=${manageBaseId}`)}
                className="flex-row items-center px-4 py-3.5 border-b border-neutral-100 gap-3"
              >
                <Settings size={17} color={COLORS.neutral[700]} />
                <Text className="text-sm font-bold text-neutral-900">Edit PG Profile</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={handleLogout}
              className="flex-row items-center px-4 py-3.5 gap-3"
            >
              <LogOut size={17} color={COLORS.error} />
              <Text className="text-sm font-bold text-red-600">Sign Out</Text>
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
