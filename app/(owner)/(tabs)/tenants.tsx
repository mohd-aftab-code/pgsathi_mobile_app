import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Linking,
  Modal,
  Alert,
  RefreshControl,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchManagerTenants, fetchOwnerListings, updateManageTenant } from '../../../src/services/ownerService';
import { extractErrorMessage, buildWhatsAppUrl } from '../../../src/services/api';
import {
  Phone,
  MessageCircle,
  Users,
  X,
  Search,
  RefreshCw,
  ArrowUpDown,
  DoorOpen,
  BedDouble,
  IndianRupee,
  Calendar,
  Edit3,
  XCircle,
  Check,
  Plus,
} from 'lucide-react-native';
import { PropertySwitcher, Skeleton, ScreenHeader } from '../../../src/components';
import { COLORS, SHADOWS } from '../../../src/theme/tokens';
import { format } from 'date-fns';
import { useAuthStore } from '../../../src/store/authStore';
import { useOwnerStore } from '../../../src/store/ownerStore';

type TabKey = 'ALL' | 'PAID' | 'DUE' | 'VACATED' | 'SINGLE' | 'SHARING';
type SortKey = 'BED' | 'NEWEST' | 'NAME' | 'RENT_DESC' | 'DUE_FIRST';

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: 'ALL', label: 'All' },
  { key: 'PAID', label: 'Paid' },
  { key: 'DUE', label: 'Pending Due' },
  { key: 'SINGLE', label: 'Single sharing' },
  { key: 'SHARING', label: 'Multi sharing' },
  { key: 'VACATED', label: 'Vacated' },
];

const SORT_OPTIONS: Array<{ key: SortKey; label: string; desc: string }> = [
  { key: 'BED', label: 'By bed number', desc: 'Room & bed order' },
  { key: 'NEWEST', label: 'By Added Date', desc: 'Newest residents first' },
  { key: 'DUE_FIRST', label: 'Due Rent First', desc: 'Unpaid this month at top' },
  { key: 'NAME', label: 'By Name (A-Z)', desc: 'Sort alphabetically' },
  { key: 'RENT_DESC', label: 'By Monthly Rent', desc: 'Highest rent first' },
];

export default function TenantsScreen() {
  const { listingId } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { selectedListingId, setSelectedListingId } = useOwnerStore();

  useEffect(() => {
    const paramId = Number(Array.isArray(listingId) ? listingId[0] : listingId);
    if (paramId && !Number.isNaN(paramId)) {
      setSelectedListingId(paramId);
    }
  }, [listingId, setSelectedListingId]);

  const effectiveListingId = selectedListingId ? String(selectedListingId) : undefined;

  const { data: listings } = useQuery({
    queryKey: ['owner-listings'],
    queryFn: fetchOwnerListings,
    enabled: isAuthenticated,
  });

  const addTargetId = effectiveListingId || (listings?.[0]?.id ? String(listings[0].id) : undefined);

  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<TabKey>('ALL');
  const [sortBy, setSortBy] = useState<SortKey>('NEWEST');
  const [sortModalOpen, setSortModalOpen] = useState(false);

  const { data: tenants, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['manager-tenants', effectiveListingId],
    queryFn: () => fetchManagerTenants(effectiveListingId),
    enabled: isAuthenticated,
  });

  const currentMonthStr = format(new Date(), 'yyyy-MM');

  const hasPaidMonth = (item: any) =>
    Boolean(item.payments?.some((p: any) => p.forMonth === currentMonthStr && p.type === 'RENT'));

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = (tenants || []).filter((t: any) => {
      const paid = hasPaidMonth(t);
      const isVacated = t.status === 'VACATED';
      const roomType = String(t.bed?.room?.type || t.room?.type || '');

      if (activeTab === 'PAID' && (!paid || isVacated)) return false;
      if (activeTab === 'DUE' && (paid || isVacated)) return false;
      if (activeTab === 'VACATED' && !isVacated) return false;
      if (activeTab === 'SINGLE' && roomType !== 'SINGLE_ROOM') return false;
      if (activeTab === 'SHARING' && roomType === 'SINGLE_ROOM') return false;

      if (!q) return true;
      return (
        String(t.name || '').toLowerCase().includes(q) ||
        String(t.phone || '').includes(q) ||
        String(t.bed?.name || '').toLowerCase().includes(q) ||
        String(t.bed?.room?.name || t.room?.name || '').toLowerCase().includes(q) ||
        String(t.listing?.title || '').toLowerCase().includes(q)
      );
    });

    return [...list].sort((a: any, b: any) => {
      if (sortBy === 'NAME') return String(a.name || '').localeCompare(String(b.name || ''));
      if (sortBy === 'RENT_DESC') return (b.monthlyRent || 0) - (a.monthlyRent || 0);
      if (sortBy === 'DUE_FIRST') {
        const aDue = hasPaidMonth(a) ? 1 : 0;
        const bDue = hasPaidMonth(b) ? 1 : 0;
        return aDue - bDue;
      }
      if (sortBy === 'BED') {
        const aBed = `${a.bed?.room?.name || a.room?.name || ''}-${a.bed?.name || ''}`;
        const bBed = `${b.bed?.room?.name || b.room?.name || ''}-${b.bed?.name || ''}`;
        return aBed.localeCompare(bBed, undefined, { numeric: true });
      }
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
  }, [tenants, search, activeTab, sortBy, currentMonthStr]);

  const handleCall = (phone: string) => Linking.openURL(`tel:${phone}`);

  const handleWhatsApp = (phone: string, name: string) => {
    const text = `Namaste ${name}, this is your PG Owner on PG Sathi.`;
    const waUrl = buildWhatsAppUrl(phone, text);
    if (waUrl) Linking.openURL(waUrl);
  };

  const handleVacateTenant = (tenant: any) => {
    Alert.alert('Mark as Vacated?', `This will mark ${tenant.name} as vacated and free their bed.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm Vacate',
        style: 'destructive',
        onPress: async () => {
          try {
            await updateManageTenant(tenant.id, { status: 'VACATED', checkOutDate: new Date().toISOString() });
            queryClient.invalidateQueries({ queryKey: ['manager-tenants'] });
            queryClient.invalidateQueries({ queryKey: ['owner-analytics'] });
            Alert.alert('Updated', 'Tenant marked as vacated.');
          } catch (err: any) {
            Alert.alert('Error', extractErrorMessage(err, 'Failed to vacate tenant'));
          }
        },
      },
    ]);
  };

  const renderTenant = ({ item }: { item: any }) => {
    const paid = hasPaidMonth(item);
    const isVacated = item.status === 'VACATED';
    const roomLabel = item.bed?.room?.name || item.room?.name || 'Unassigned';
    const bedLabel = item.bed?.name || '-';
    const joinedStr = item.checkInDate
      ? format(new Date(item.checkInDate), 'dd MMM yyyy')
      : item.createdAt
      ? format(new Date(item.createdAt), 'dd MMM yyyy')
      : 'Active Stay';

    return (
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={() => router.push(`/(owner)/tenant/${item.id}` as any)}
        className="bg-white rounded-3xl border border-neutral-200/80 p-4 mb-4"
        style={SHADOWS.card}
      >
        {/* Top Row: Avatar + Name/Phone + Status Pill */}
        <View className="flex-row items-center justify-between mb-3.5">
          <View className="flex-row items-center gap-3 flex-1 pr-2">
            <View className="w-12 h-12 rounded-full bg-primary-50 border border-primary-200 items-center justify-center">
              <Text className="font-black text-primary-700 text-lg">
                {(item.name || 'R').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="font-black text-neutral-900 text-base" numberOfLines={1}>
                {item.name}
              </Text>
              <Text className="text-xs text-neutral-500 font-medium mt-0.5" numberOfLines={1}>
                +91 {String(item.phone || '').slice(-10)} {item.listing?.title ? `• ${item.listing.title}` : ''}
              </Text>
            </View>
          </View>

          <View
            className={`px-3 py-1 rounded-full border ${
              isVacated
                ? 'bg-neutral-100 border-neutral-200'
                : paid
                ? 'bg-green-50 border-green-200'
                : 'bg-orange-50 border-orange-200'
            }`}
          >
            <Text
              className={`text-[11px] font-bold ${
                isVacated ? 'text-neutral-600' : paid ? 'text-green-700' : 'text-orange-700'
              }`}
            >
              ● {isVacated ? 'Vacated' : paid ? 'Active · Paid' : 'Rent Due'}
            </Text>
          </View>
        </View>

        {/* 2x2 Info Grid matching Reference Residents Card */}
        <View className="flex-row gap-2.5 mb-2.5">
          <View className="flex-1 bg-neutral-50 rounded-2xl p-3 flex-row items-center gap-2.5 border border-neutral-100">
            <DoorOpen size={16} color={COLORS.neutral[500]} />
            <View className="flex-1">
              <Text className="text-[10px] font-semibold text-neutral-400">Room</Text>
              <Text className="text-xs font-extrabold text-neutral-900 mt-0.5" numberOfLines={1}>
                {roomLabel}
              </Text>
            </View>
          </View>
          <View className="flex-1 bg-neutral-50 rounded-2xl p-3 flex-row items-center gap-2.5 border border-neutral-100">
            <BedDouble size={16} color={COLORS.neutral[500]} />
            <View className="flex-1">
              <Text className="text-[10px] font-semibold text-neutral-400">Bed</Text>
              <Text className="text-xs font-extrabold text-neutral-900 mt-0.5" numberOfLines={1}>
                {bedLabel}
              </Text>
            </View>
          </View>
        </View>

        <View className="flex-row gap-2.5 mb-3.5">
          <View className="flex-1 bg-neutral-50 rounded-2xl p-3 flex-row items-center gap-2.5 border border-neutral-100">
            <IndianRupee size={16} color={COLORS.primary[600]} />
            <View className="flex-1">
              <Text className="text-[10px] font-semibold text-neutral-400">Monthly Rent</Text>
              <Text className="text-xs font-extrabold text-neutral-900 mt-0.5">
                ₹{(item.monthlyRent || 0).toLocaleString('en-IN')}/mo
              </Text>
            </View>
          </View>
          <View className="flex-1 bg-neutral-50 rounded-2xl p-3 flex-row items-center gap-2.5 border border-neutral-100">
            <Calendar size={16} color={COLORS.neutral[500]} />
            <View className="flex-1">
              <Text className="text-[10px] font-semibold text-neutral-400">Move-in Date</Text>
              <Text className="text-xs font-extrabold text-neutral-900 mt-0.5" numberOfLines={1}>
                {joinedStr}
              </Text>
            </View>
          </View>
        </View>

        {/* Bottom Action Pill Row matching Reference Screenshot 24 */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() => router.push(`/(owner)/tenant/${item.id}` as any)}
              className="bg-primary-50 border border-primary-100 px-3.5 py-2 rounded-full flex-row items-center gap-1.5"
            >
              <Edit3 size={13} color={COLORS.primary[700]} />
              <Text className="text-xs font-bold text-primary-700">Details & KYC</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleCall(item.phone)}
              className="bg-green-50 border border-green-100 px-3.5 py-2 rounded-full flex-row items-center gap-1.5"
            >
              <Phone size={13} color="#15803d" />
              <Text className="text-xs font-bold text-green-700">Call</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleWhatsApp(item.phone, item.name)}
              className="bg-green-50 border border-green-100 px-3.5 py-2 rounded-full flex-row items-center gap-1.5"
            >
              <MessageCircle size={13} color="#15803d" />
              <Text className="text-xs font-bold text-green-700">WhatsApp</Text>
            </TouchableOpacity>

            {!isVacated && (
              <TouchableOpacity
                onPress={() => handleVacateTenant(item)}
                className="bg-red-50 border border-red-100 px-3.5 py-2 rounded-full flex-row items-center gap-1.5"
              >
                <XCircle size={13} color="#dc2626" />
                <Text className="text-xs font-bold text-red-600">Vacate</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Residents"
        subtitle={`${filtered.length} resident${filtered.length === 1 ? '' : 's'} tracked`}
        showBack={Boolean(listingId)}
        rightSlot={
          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() => refetch()}
              className="w-9 h-9 rounded-full bg-neutral-100 items-center justify-center"
            >
              <RefreshCw size={16} color={COLORS.neutral[700]} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSortModalOpen(true)}
              className="w-9 h-9 rounded-full bg-neutral-100 items-center justify-center"
            >
              <ArrowUpDown size={16} color={COLORS.neutral[700]} />
            </TouchableOpacity>
            {addTargetId ? (
              <TouchableOpacity
                onPress={() => router.push(`/(owner)/manage/${addTargetId}/add-tenant` as any)}
                className="w-9 h-9 rounded-full bg-primary-600 items-center justify-center"
              >
                <Plus size={18} color="#fff" />
              </TouchableOpacity>
            ) : null}
          </View>
        }
      />

      <PropertySwitcher variant="bar" />

      {/* Rounded Search Input */}
      <View className="bg-white px-4 pt-3 pb-2 border-b border-neutral-100">
        <View className="flex-row items-center bg-neutral-100 rounded-2xl px-3.5 h-11 mb-2.5">
          <Search size={16} color={COLORS.neutral[400]} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by name, phone or bed..."
            placeholderTextColor={COLORS.neutral[400]}
            className="flex-1 ml-2.5 text-sm text-neutral-900"
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <X size={16} color={COLORS.neutral[400]} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Underline Filter Tabs matching Screenshot 24-29 */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {TABS.map((t) => {
            const active = activeTab === t.key;
            return (
              <TouchableOpacity
                key={t.key}
                onPress={() => setActiveTab(t.key)}
                className={`mr-5 pb-2.5 border-b-2 ${active ? 'border-primary-600' : 'border-transparent'}`}
              >
                <Text className={`text-xs font-bold ${active ? 'text-primary-700' : 'text-neutral-500'}`}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {isLoading ? (
        <View className="px-4 pt-4">
          {[1, 2, 3].map((k) => (
            <View key={k} className="bg-white rounded-3xl mb-4 p-4 border border-neutral-200/80">
              <Skeleton width="100%" height={140} borderRadius={16} />
            </View>
          ))}
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load residents.</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderTenant}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center justify-center py-14 px-6">
              <View className="w-20 h-20 rounded-full bg-primary-50 border border-primary-100 items-center justify-center mb-4">
                <Users size={32} color={COLORS.primary[600]} />
              </View>
              <Text className="text-lg font-black text-neutral-900 mb-1">
                {activeTab === 'ALL' ? 'No residents found' : `No ${TABS.find((t) => t.key === activeTab)?.label.toLowerCase()} residents`}
              </Text>
              <Text className="text-xs text-neutral-500 text-center mb-5 leading-5">
                Residents will appear here once they are onboarded to a bed.
              </Text>
              {activeTab !== 'ALL' && (
                <TouchableOpacity
                  onPress={() => {
                    setActiveTab('ALL');
                    setSearch('');
                  }}
                  className="bg-primary-600 px-5 py-3 rounded-full flex-row items-center gap-2"
                >
                  <RefreshCw size={14} color="#fff" />
                  <Text className="text-white text-xs font-bold">Show all residents</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}

      {/* Sort By Bottom Sheet matching Screenshot 30 */}
      <Modal visible={sortModalOpen} animationType="slide" transparent onRequestClose={() => setSortModalOpen(false)}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setSortModalOpen(false)}
          className="flex-1 bg-black/45 justify-end"
        >
          <View className="bg-white rounded-t-3xl p-6 pb-8">
            <View className="w-10 h-1 bg-neutral-200 rounded-full self-center mb-4" />
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Sort By</Text>
              <TouchableOpacity onPress={() => setSortModalOpen(false)}>
                <X size={20} color={COLORS.neutral[700]} />
              </TouchableOpacity>
            </View>
            {SORT_OPTIONS.map((opt) => {
              const selected = sortBy === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  onPress={() => {
                    setSortBy(opt.key);
                    setSortModalOpen(false);
                  }}
                  className="py-3.5 flex-row items-center justify-between border-b border-neutral-100"
                >
                  <View>
                    <Text className={`text-sm font-bold ${selected ? 'text-primary-700' : 'text-neutral-900'}`}>
                      {opt.label}
                    </Text>
                    <Text className="text-xs text-neutral-500 mt-0.5">{opt.desc}</Text>
                  </View>
                  {selected && (
                    <View className="w-6 h-6 rounded-full bg-primary-600 items-center justify-center">
                      <Check size={14} color="#fff" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}
