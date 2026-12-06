import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  RefreshControl,
  TextInput,
  Linking,
  Share,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter, useSegments } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Sparkles,
  FileText,
  Search,
  Calendar,
  BedDouble,
  Share2,
  MessageCircle,
  Wallet,
  X,
  SlidersHorizontal,
  Edit3,
} from 'lucide-react-native';
import { fetchManageBills, generateMonthlyBills, updateManageBill } from '../../../../src/services/ownerService';
import { extractErrorMessage, buildWhatsAppUrl } from '../../../../src/services/api';
import { ScreenHeader, EmptyState, PropertySwitcher } from '../../../../src/components';
import { COLORS, GRADIENTS, SHADOWS } from '../../../../src/theme/tokens';
import { useOwnerStore } from '../../../../src/store/ownerStore';

type FilterTab = 'ALL' | 'PAID' | 'PENDING';

export default function RentBills() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const segments = useSegments();
  const queryClient = useQueryClient();
  const isManager = segments[0] === '(manager)';
  const base = isManager ? '/(manager)' : '/(owner)';
  const setSelectedListingId = useOwnerStore((s) => s.setSelectedListingId);
  const [generating, setGenerating] = useState(false);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<FilterTab>('ALL');
  const [monthFilter, setMonthFilter] = useState<string>('ALL');
  const [filterModal, setFilterModal] = useState(false);
  const [editingBill, setEditingBill] = useState<any>(null);
  const [editRentAmt, setEditRentAmt] = useState('');
  const [editElecAmt, setEditElecAmt] = useState('');
  const [editOtherAmt, setEditOtherAmt] = useState('');
  const [editLateFee, setEditLateFee] = useState('');
  const [savingBill, setSavingBill] = useState(false);

  const { data: bills, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['pg-bills', id],
    queryFn: () => fetchManageBills(id as string),
    enabled: !!id,
  });

  const stats = useMemo(() => {
    let totalReceived = 0;
    let totalPending = 0;
    (bills || []).forEach((item: any) => {
      const total = item.rentAmount + (item.electricity || 0) + (item.otherAmount || 0) + (item.lateFee || 0);
      const paid = (item.payments || []).reduce((s: number, p: any) => s + p.amount, 0);
      totalReceived += paid;
      if (paid < total) totalPending += total - paid;
    });
    return { totalReceived, totalPending };
  }, [bills]);

  const monthsAvailable = useMemo(() => {
    const set = new Set<string>();
    (bills || []).forEach((b: any) => {
      if (b.forMonth) set.add(b.forMonth);
    });
    return Array.from(set);
  }, [bills]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (bills || []).filter((item: any) => {
      const total = item.rentAmount + (item.electricity || 0) + (item.otherAmount || 0) + (item.lateFee || 0);
      const paid = (item.payments || []).reduce((s: number, p: any) => s + p.amount, 0);
      const isPaid = paid >= total;

      if (tab === 'PAID' && !isPaid) return false;
      if (tab === 'PENDING' && isPaid) return false;
      if (monthFilter !== 'ALL' && item.forMonth !== monthFilter) return false;

      if (!q) return true;
      return (
        String(item.tenant?.name || '').toLowerCase().includes(q) ||
        String(item.tenant?.phone || '').includes(q) ||
        String(item.billNo || '').toLowerCase().includes(q)
      );
    });
  }, [bills, search, tab, monthFilter]);

  const openEditBill = (item: any) => {
    setEditingBill(item);
    setEditRentAmt(String(item.rentAmount || 0));
    setEditElecAmt(String(item.electricity || 0));
    setEditOtherAmt(String(item.otherAmount || 0));
    setEditLateFee(String(item.lateFee || 0));
  };

  const handleSaveBill = async () => {
    if (!editingBill) return;
    setSavingBill(true);
    try {
      await updateManageBill(editingBill.id, {
        rentAmount: parseInt(editRentAmt || '0', 10) || 0,
        electricity: parseInt(editElecAmt || '0', 10) || 0,
        otherAmount: parseInt(editOtherAmt || '0', 10) || 0,
        lateFee: parseInt(editLateFee || '0', 10) || 0,
      });
      setEditingBill(null);
      queryClient.invalidateQueries({ queryKey: ['pg-bills', id] });
      Alert.alert('Updated', 'Invoice charges updated.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update invoice'));
    } finally {
      setSavingBill(false);
    }
  };

  const handleAutoGenerate = async () => {
    setGenerating(true);
    try {
      const res = await generateMonthlyBills({ listingId: parseInt(id as string, 10) });
      queryClient.invalidateQueries({ queryKey: ['pg-bills', id] });
      Alert.alert('Bills Generated', res.message || 'Monthly rent bills generated.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to generate bills'));
    } finally {
      setGenerating(false);
    }
  };

  const handleShareReceipt = async (item: any, total: number, isPaid: boolean) => {
    await Share.share({
      message: `PG Sathi Rent ${isPaid ? 'Receipt' : 'Invoice'}\nBill No: ${item.billNo}\nResident: ${
        item.tenant?.name || 'Resident'
      }\nMonth: ${item.forMonth}\nAmount: ₹${total.toLocaleString('en-IN')}\nStatus: ${isPaid ? 'PAID' : 'PENDING'}`,
    });
  };

  const handleWhatsAppBill = (item: any, total: number, isPaid: boolean) => {
    const phone = item.tenant?.phone;
    if (!phone) return Alert.alert('No Phone', 'Tenant phone number unavailable.');
    const msg = isPaid
      ? `Namaste ${item.tenant?.name}, your rent payment of ₹${total.toLocaleString('en-IN')} (${item.billNo}) for ${item.forMonth} is PAID. Thank you! - PG Sathi`
      : `Namaste ${item.tenant?.name}, rent invoice ${item.billNo} for ${item.forMonth} of ₹${total.toLocaleString('en-IN')} is pending. Kindly pay at your earliest. - PG Sathi`;
    const waUrl = buildWhatsAppUrl(phone, msg);
    if (waUrl) Linking.openURL(waUrl);
  };

  const renderBill = ({ item }: { item: any }) => {
    const total = item.rentAmount + (item.electricity || 0) + (item.otherAmount || 0) + (item.lateFee || 0);
    const paid = (item.payments || []).reduce((s: number, p: any) => s + p.amount, 0);
    const isPaid = paid >= total;

    return (
      <View className="bg-white rounded-3xl mb-4 border border-neutral-200/80 overflow-hidden" style={SHADOWS.card}>
        {/* Ticket Top Section matching Screenshot 43-44 */}
        <View className="p-4 flex-row items-start justify-between">
          <View className="flex-row items-center flex-1 pr-3">
            <View className="w-11 h-11 rounded-xl bg-primary-50 border border-primary-100 items-center justify-center mr-3">
              <Text className="text-base font-black text-primary-700">
                {(item.tenant?.name || 'R').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-base font-black text-neutral-900" numberOfLines={1}>
                {item.tenant?.name || 'Tenant'}
              </Text>
              <Text className="text-xs text-neutral-500 mt-0.5" numberOfLines={1}>
                {item.tenant?.phone ? `+91 ${String(item.tenant.phone).slice(-10)}` : ''}
              </Text>
              <Text className="text-[11px] font-semibold text-neutral-400 mt-0.5" numberOfLines={1}>
                {item.billNo} • Due {new Date(item.dueDate).toLocaleDateString('en-IN')}
              </Text>
            </View>
          </View>

          <View className="items-end">
            <Text className="text-xl font-black text-neutral-900">₹{total.toLocaleString('en-IN')}</Text>
            <View
              className={`mt-1 px-2.5 py-0.5 rounded-full border ${
                isPaid ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'
              }`}
            >
              <Text className={`text-[11px] font-bold ${isPaid ? 'text-green-700' : 'text-orange-700'}`}>
                {isPaid ? 'Paid' : 'Pending'}
              </Text>
            </View>
          </View>
        </View>

        {/* Perforated Dashed Ticket Divider */}
        <View className="flex-row items-center relative my-1">
          <View className="w-3 h-6 rounded-r-full bg-canvas border-r border-t border-b border-neutral-200/80" />
          <View className="flex-1 border-b border-dashed border-neutral-200 mx-1" />
          <View className="w-3 h-6 rounded-l-full bg-canvas border-l border-t border-b border-neutral-200/80" />
        </View>

        {/* Ticket Bottom Metadata & 1-Tap Action Buttons */}
        <View className="px-4 pt-2 pb-4 flex-row items-center justify-between">
          <View className="flex-1 pr-2 gap-1">
            <View className="flex-row items-center gap-1.5">
              <Calendar size={12} color={COLORS.neutral[500]} />
              <Text className="text-xs font-medium text-neutral-600">{item.forMonth}</Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              <BedDouble size={12} color={COLORS.neutral[500]} />
              <Text className="text-xs font-medium text-neutral-600">
                {item.tenant?.bed?.name ? `Bed ${item.tenant.bed.name}` : 'Active Tenant'}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() => openEditBill(item)}
              className="w-9 h-9 rounded-xl bg-neutral-100 items-center justify-center"
            >
              <Edit3 size={15} color={COLORS.neutral[700]} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleShareReceipt(item, total, isPaid)}
              className="w-9 h-9 rounded-xl bg-neutral-100 items-center justify-center"
            >
              <Share2 size={15} color={COLORS.neutral[700]} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleWhatsAppBill(item, total, isPaid)}
              className="w-9 h-9 rounded-xl bg-green-50 border border-green-100 items-center justify-center"
            >
              <MessageCircle size={15} color="#15803d" />
            </TouchableOpacity>
            {!isPaid && (
              <TouchableOpacity
                onPress={() => router.push(`${base}/manage/${id}/add-bill` as any)}
                className="w-9 h-9 rounded-xl bg-primary-50 border border-primary-100 items-center justify-center"
              >
                <Wallet size={15} color={COLORS.primary[700]} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader
        title="Invoices"
        subtitle="Generate rent bills & digital receipts"
        rightSlot={
          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={handleAutoGenerate}
              disabled={generating}
              className="bg-primary-50 border border-primary-200 px-3 py-2 rounded-full flex-row items-center gap-1"
            >
              <Sparkles size={13} color={COLORS.primary[700]} />
              <Text className="text-xs font-bold text-primary-700">{generating ? '...' : 'Auto-Gen'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="bg-primary-600 w-9 h-9 rounded-full items-center justify-center"
              onPress={() => router.push(`${base}/manage/${id}/add-bill` as any)}
            >
              <Plus size={18} color="#ffffff" />
            </TouchableOpacity>
          </View>
        }
      />

      {!isManager && (
        <PropertySwitcher
          variant="bar"
          allowAll={false}
          valueId={Number(id) || undefined}
          onSelectProperty={(pg) => {
            if (pg && String(pg.id) !== String(id)) {
              setSelectedListingId(pg.id);
              router.replace(`/(owner)/manage/${pg.id}/bills` as any);
            }
          }}
        />
      )}

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load invoices.</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderBill}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View className="mb-4">
              {/* Violet Gradient Invoices Banner matching Screenshot 43 */}
              <View className="rounded-3xl overflow-hidden mb-3.5" style={SHADOWS.elevated}>
                <LinearGradient
                  colors={[...GRADIENTS.primary]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ padding: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
                >
                  <View>
                    <Text className="text-[10px] font-bold uppercase tracking-widest text-primary-100 mb-1">
                      TOTAL RENT RECEIVED
                    </Text>
                    <Text className="text-3xl font-black text-white">
                      ₹{stats.totalReceived.toLocaleString('en-IN')}
                    </Text>
                    {stats.totalPending > 0 && (
                      <Text className="text-xs font-semibold text-primary-100 mt-1">
                        Pending dues: ₹{stats.totalPending.toLocaleString('en-IN')}
                      </Text>
                    )}
                  </View>
                  <View className="bg-white/15 border border-white/20 px-4 py-2.5 rounded-2xl items-center">
                    <Text className="text-lg font-black text-white">{(bills || []).length}</Text>
                    <Text className="text-[10px] font-semibold text-primary-100">receipts</Text>
                  </View>
                </LinearGradient>
              </View>

              {/* Search + Filter Modal Button matching Screenshot 42-43 */}
              <View className="flex-row items-center gap-2 mb-3">
                <View className="flex-1 flex-row items-center bg-white border border-neutral-200 rounded-2xl px-3.5 h-11">
                  <Search size={16} color={COLORS.neutral[400]} />
                  <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search resident name, phone or bill..."
                    placeholderTextColor={COLORS.neutral[400]}
                    className="flex-1 ml-2 text-sm text-neutral-900"
                  />
                  {search ? (
                    <TouchableOpacity onPress={() => setSearch('')}>
                      <X size={15} color={COLORS.neutral[400]} />
                    </TouchableOpacity>
                  ) : null}
                </View>
                <TouchableOpacity
                  onPress={() => setFilterModal(true)}
                  className={`w-11 h-11 rounded-2xl border items-center justify-center ${
                    monthFilter !== 'ALL' || tab !== 'ALL'
                      ? 'bg-primary-50 border-primary-500'
                      : 'bg-white border-neutral-200'
                  }`}
                >
                  <SlidersHorizontal size={17} color={COLORS.primary[700]} />
                </TouchableOpacity>
              </View>

              {/* 3-Way Segmented Pill Tabs matching Screenshot 43-44 */}
              <View className="bg-white p-1 rounded-2xl border border-neutral-200 flex-row">
                {(['ALL', 'PAID', 'PENDING'] as FilterTab[]).map((t) => {
                  const active = tab === t;
                  return (
                    <TouchableOpacity
                      key={t}
                      onPress={() => setTab(t)}
                      className={`flex-1 py-2.5 rounded-xl items-center ${active ? 'bg-primary-600' : 'bg-transparent'}`}
                    >
                      <Text className={`text-xs font-bold ${active ? 'text-white' : 'text-neutral-600'}`}>
                        {t === 'ALL' ? 'All' : t === 'PAID' ? 'Paid' : 'Pending'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              icon={<FileText size={28} color={COLORS.primary[600]} />}
              title="No Invoices Found"
              description='Tap "Auto-Gen" above to generate monthly rent bills for all active tenants in one tap.'
            />
          }
        />
      )}
      {/* Filter Invoices Bottom Sheet matching Screenshot 42 */}
      <Modal visible={filterModal} animationType="slide" transparent onRequestClose={() => setFilterModal(false)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 pb-8">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">Filter invoices</Text>
              <TouchableOpacity
                onPress={() => {
                  setMonthFilter('ALL');
                  setTab('ALL');
                  setSearch('');
                }}
              >
                <Text className="text-xs font-bold text-red-600">Reset</Text>
              </TouchableOpacity>
            </View>

            <Text className="text-[11px] font-bold uppercase text-neutral-400 mb-2">INVOICE NUMBER / RESIDENT</Text>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="e.g. INV-2026-001 or name"
              placeholderTextColor={COLORS.neutral[400]}
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-4 text-neutral-900"
            />

            <Text className="text-[11px] font-bold uppercase text-neutral-400 mb-2">BILLING MONTH</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              <TouchableOpacity
                onPress={() => setMonthFilter('ALL')}
                className={`mr-2 px-3.5 py-2 rounded-full border ${
                  monthFilter === 'ALL' ? 'bg-primary-50 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                }`}
              >
                <Text className={`text-xs font-bold ${monthFilter === 'ALL' ? 'text-primary-700' : 'text-neutral-600'}`}>
                  All months
                </Text>
              </TouchableOpacity>
              {monthsAvailable.map((m) => (
                <TouchableOpacity
                  key={m}
                  onPress={() => setMonthFilter(m)}
                  className={`mr-2 px-3.5 py-2 rounded-full border ${
                    monthFilter === m ? 'bg-primary-50 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                  }`}
                >
                  <Text className={`text-xs font-bold ${monthFilter === m ? 'text-primary-700' : 'text-neutral-600'}`}>
                    {m}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text className="text-[11px] font-bold uppercase text-neutral-400 mb-2">PAYMENT STATUS</Text>
            <View className="flex-row border border-neutral-200 rounded-2xl p-1 mb-5">
              {(['ALL', 'PAID', 'PENDING'] as FilterTab[]).map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setTab(t)}
                  className={`flex-1 py-2.5 rounded-xl items-center ${tab === t ? 'bg-primary-600' : 'bg-transparent'}`}
                >
                  <Text className={`text-xs font-bold ${tab === t ? 'text-white' : 'text-neutral-600'}`}>
                    {t === 'ALL' ? 'All' : t === 'PAID' ? 'Paid' : 'Pending'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              onPress={() => setFilterModal(false)}
              className="bg-primary-600 py-3.5 rounded-2xl items-center"
            >
              <Text className="text-white font-black text-sm">
                Show {filtered.length} invoice{filtered.length === 1 ? '' : 's'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Edit Invoice Charges Modal */}
      <Modal visible={!!editingBill} animationType="slide" transparent onRequestClose={() => setEditingBill(null)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 pb-8">
            <View className="flex-row justify-between items-center mb-4">
              <View>
                <Text className="text-lg font-black text-neutral-900">Edit Invoice Charges</Text>
                <Text className="text-xs text-neutral-500">{editingBill?.tenant?.name} • {editingBill?.billNo}</Text>
              </View>
              <TouchableOpacity onPress={() => setEditingBill(null)}>
                <X size={20} color={COLORS.neutral[700]} />
              </TouchableOpacity>
            </View>
            <View className="flex-row gap-3 mb-3">
              <View className="flex-1">
                <Text className="text-xs font-bold text-neutral-600 mb-1">Base Rent (₹)</Text>
                <TextInput value={editRentAmt} onChangeText={setEditRentAmt} keyboardType="numeric" className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 font-bold text-neutral-900" />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-neutral-600 mb-1">Electricity (₹)</Text>
                <TextInput value={editElecAmt} onChangeText={setEditElecAmt} keyboardType="numeric" className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 font-bold text-neutral-900" />
              </View>
            </View>
            <View className="flex-row gap-3 mb-5">
              <View className="flex-1">
                <Text className="text-xs font-bold text-neutral-600 mb-1">Other Charges (₹)</Text>
                <TextInput value={editOtherAmt} onChangeText={setEditOtherAmt} keyboardType="numeric" className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 font-bold text-neutral-900" />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-bold text-neutral-600 mb-1">Late Fee (₹)</Text>
                <TextInput value={editLateFee} onChangeText={setEditLateFee} keyboardType="numeric" className="bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 font-bold text-neutral-900" />
              </View>
            </View>
            <TouchableOpacity
              onPress={handleSaveBill}
              disabled={savingBill}
              className="bg-primary-600 py-3.5 rounded-2xl items-center"
            >
              <Text className="text-white font-bold">{savingBill ? 'Updating...' : 'Save Charges'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
