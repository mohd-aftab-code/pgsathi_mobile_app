import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  RefreshControl,
  Alert,
  Modal,
  AppState,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CheckCircle2,
  Award,
  Check,
  Star,
  Clock,
  Calendar,
  ShieldCheck,
  AlertTriangle,
  Phone,
  Mail,
  CreditCard,
  X,
  RefreshCw,
} from 'lucide-react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  activateFreePlan,
  createSubscriptionOrder,
  fetchOwnerSubscription,
  verifySubscriptionOrder,
} from '../../src/services/ownerService';
import { extractErrorMessage, WEB_URL } from '../../src/services/api';
import { ScreenHeader } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

type CycleId = 'MONTHLY' | 'QUARTERLY' | 'HALF_YEARLY' | 'YEARLY';

const CYCLES: Array<{
  id: CycleId;
  label: string;
  shortLabel: string;
  months: number;
  priceField: 'price' | 'quarterlyPrice' | 'halfYearlyPrice' | 'yearlyPrice';
}> = [
  { id: 'MONTHLY', label: 'Monthly', shortLabel: 'mo', months: 1, priceField: 'price' },
  { id: 'QUARTERLY', label: '3 Months', shortLabel: '3 mo', months: 3, priceField: 'quarterlyPrice' },
  { id: 'HALF_YEARLY', label: '6 Months', shortLabel: '6 mo', months: 6, priceField: 'halfYearlyPrice' },
  { id: 'YEARLY', label: '1 Year', shortLabel: 'yr', months: 12, priceField: 'yearlyPrice' },
];

const fmtDate = (d?: string | Date | null) => {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

function getPriceForCycle(plan: any, cycle: CycleId): number | null {
  const meta = CYCLES.find((c) => c.id === cycle);
  if (!meta || !plan) return null;
  const val = plan[meta.priceField];
  return typeof val === 'number' ? val : null;
}

function getSavingPercent(plan: any, cycle: CycleId): number {
  const meta = CYCLES.find((c) => c.id === cycle);
  const price = getPriceForCycle(plan, cycle);
  if (!meta || price === null || !plan?.price || plan.price <= 0) return 0;
  const straight = plan.price * meta.months;
  if (straight <= price) return 0;
  return Math.round(((straight - price) / straight) * 100);
}

export default function SubscriptionScreen() {
  const queryClient = useQueryClient();
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [cycle, setCycle] = useState<CycleId>('MONTHLY');
  const [paying, setPaying] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<{
    orderId: string;
    planSlug: string;
    planName: string;
    cycle: CycleId;
    amount: number;
    paymentUrl: string;
  } | null>(null);

  const pendingOrderRef = useRef(pendingOrder);
  pendingOrderRef.current = pendingOrder;

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['owner-subscription'],
    queryFn: fetchOwnerSubscription,
  });

  const sub = data?.currentSubscription;
  const allPlans: any[] = data?.plans || [];
  const invoices: any[] = data?.invoices || [];
  const usage = data?.usage || { listings: 0, tenants: 0 };

  const isOnTrial = Boolean(data?.isOnTrial || sub?.status === 'TRIAL');
  const trialDaysLeft =
    data?.trialDaysLeft ??
    (isOnTrial && sub?.endDate
      ? Math.max(0, Math.ceil((new Date(sub.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
      : data?.trial?.daysLeft ?? 0);

  const paidPlans = useMemo(() => allPlans.filter((p) => (p.price || 0) > 0), [allPlans]);
  const freePlans = useMemo(() => allPlans.filter((p) => (p.price || 0) === 0), [allPlans]);
  const displayPlans = paidPlans.length > 0 ? paidPlans : allPlans;

  // Determine which billing cycles any plan actually offers
  const offeredCycles = useMemo(() => {
    const list = CYCLES.filter((c) => displayPlans.some((p) => getPriceForCycle(p, c.id) !== null));
    return list.length > 0 ? list : [CYCLES[0]];
  }, [displayPlans]);

  // Preselect recommended / non-current paid plan cleanly
  const defaultPlan = useMemo(() => {
    if (displayPlans.length === 0) return null;
    const nonCurrent = displayPlans.filter((p) => !(sub?.status === 'ACTIVE' && sub.planId === p.id));
    return (
      nonCurrent.find((p) => p.recommended || p.slug === 'pro') ||
      nonCurrent[0] ||
      displayPlans[0]
    );
  }, [displayPlans, sub?.status, sub?.planId]);

  const activePlan = allPlans.find((p) => p.id === selectedPlanId) || defaultPlan;
  const isCurrentActivePlan = Boolean(activePlan && sub?.status === 'ACTIVE' && sub.planId === activePlan.id);

  // Pick valid price for activePlan + cycle (fall back to monthly if plan doesn't offer selected cycle)
  const selectedCyclePrice = activePlan ? getPriceForCycle(activePlan, cycle) : null;
  const effectiveCycle: CycleId = selectedCyclePrice !== null ? cycle : 'MONTHLY';
  const effectiveCycleMeta = CYCLES.find((c) => c.id === effectiveCycle) || CYCLES[0];
  const payableAmount =
    (activePlan ? getPriceForCycle(activePlan, effectiveCycle) : null) ?? activePlan?.price ?? 0;

  const verifyOrder = async (order: NonNullable<typeof pendingOrder>, silent = false) => {
    if (verifying) return;
    setVerifying(true);
    try {
      const res = await verifySubscriptionOrder({
        orderId: order.orderId,
        planId: order.planSlug,
        billingCycle: order.cycle,
      });
      if (res?.success) {
        setPendingOrder(null);
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['owner-subscription'] }),
          queryClient.invalidateQueries({ queryKey: ['owner-analytics'] }),
          queryClient.invalidateQueries({ queryKey: ['owner-listings'] }),
        ]);
        Alert.alert('Plan Activated!', res.message || `${order.planName} is now active on your account.`);
      } else if (!silent) {
        Alert.alert('Verification Pending', res?.message || 'Payment not confirmed yet. Tap Verify again after completing payment.');
      }
    } catch (err: any) {
      if (!silent) {
        Alert.alert('Verification Pending', extractErrorMessage(err, 'Could not confirm payment yet.'));
      }
    } finally {
      setVerifying(false);
    }
  };

  // Auto-verify payment when user returns to app from Cashfree checkout browser
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active' && pendingOrderRef.current) {
        verifyOrder(pendingOrderRef.current, true);
      }
    });
    return () => subscription.remove();
  }, []);

  const handleCheckout = async () => {
    if (!activePlan) return;

    if (payableAmount <= 0) {
      setPaying(true);
      try {
        const res = await activateFreePlan({ planId: activePlan.slug, billingCycle: effectiveCycle });
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['owner-subscription'] }),
          queryClient.invalidateQueries({ queryKey: ['owner-analytics'] }),
        ]);
        Alert.alert('Activated', res?.message || `${activePlan.name} plan activated.`);
      } catch (err: any) {
        Alert.alert('Error', extractErrorMessage(err, 'Failed to activate plan'));
      } finally {
        setPaying(false);
      }
      return;
    }

    setPaying(true);
    try {
      const order = await createSubscriptionOrder({
        planId: activePlan.slug,
        billingCycle: effectiveCycle,
      });
      if (!order?.success || !order?.paymentUrl) {
        throw new Error(order?.message || 'Could not initiate payment');
      }
      const nextPending = {
        orderId: order.orderId,
        planSlug: activePlan.slug,
        planName: activePlan.name,
        cycle: effectiveCycle,
        amount: order.amount || payableAmount,
        paymentUrl: order.paymentUrl,
      };
      setPendingOrder(nextPending);
      await Linking.openURL(order.paymentUrl);
    } catch (err: any) {
      const msg = extractErrorMessage(err, 'Could not start payment checkout.');
      Alert.alert(
        'Checkout Notice',
        `${msg}\n\nYou can also complete upgrade on pgsathi.in checkout page.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Open Web Checkout',
            onPress: () =>
              Linking.openURL(
                `${WEB_URL}/dashboard/owner/subscription/checkout?plan=${encodeURIComponent(activePlan.slug)}&cycle=${effectiveCycle}`
              ),
          },
        ]
      );
    } finally {
      setPaying(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top', 'bottom']}>
      <ScreenHeader
        title="Subscription & Plans"
        subtitle={
          isOnTrial
            ? `15-Day Free Trial • ${trialDaysLeft}d left`
            : sub?.plan?.name
            ? `Active: ${sub.plan.name}`
            : `Tier: ${data?.tier || 'FREE'}`
        }
      />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={COLORS.primary[600]} />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 font-bold text-center mb-3">Failed to load subscription details.</Text>
          <TouchableOpacity onPress={() => refetch()} className="bg-primary-600 px-5 py-2.5 rounded-xl">
            <Text className="text-white font-bold text-xs">Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <ScrollView
            className="flex-1 px-3.5 pt-3"
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
          >
            {/* Paid-but-pending activation warning */}
            {data?.paidButNotActive && (
              <View className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 mb-3">
                <View className="flex-row items-start gap-2.5">
                  <AlertTriangle size={18} color="#d97706" />
                  <View className="flex-1">
                    <Text className="text-xs font-black text-amber-900">Payment Received — Activation Pending</Text>
                    <Text className="text-[11px] text-amber-800 mt-1">
                      Your payment is recorded. Pull down to refresh or contact support if your plan is still inactive.
                    </Text>
                    <View className="flex-row gap-2 mt-2">
                      <TouchableOpacity
                        onPress={() => Linking.openURL('tel:+919696110243')}
                        className="bg-amber-600 px-3 py-1.5 rounded-lg flex-row items-center gap-1"
                      >
                        <Phone size={11} color="#fff" />
                        <Text className="text-white text-[11px] font-bold">Call Support</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => Linking.openURL('mailto:pgsathi.support@gmail.com')}
                        className="bg-white border border-amber-300 px-3 py-1.5 rounded-lg flex-row items-center gap-1"
                      >
                        <Mail size={11} color="#92400e" />
                        <Text className="text-amber-900 text-[11px] font-bold">Email</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* 1. Live Trial / Active Subscription Status Card matching Web */}
            {isOnTrial && sub ? (
              <View className="bg-orange-50 border border-orange-200 rounded-2xl p-4 mb-3.5" style={SHADOWS.card}>
                <View className="flex-row items-start justify-between mb-3">
                  <View className="flex-1 pr-2">
                    <View className="self-start bg-orange-100 border border-orange-200 px-2.5 py-0.5 rounded-full flex-row items-center gap-1 mb-1.5">
                      <Clock size={11} color="#c2410c" />
                      <Text className="text-[10px] font-black text-orange-800 uppercase">FREE TRIAL ACTIVE</Text>
                    </View>
                    <Text className="text-lg font-black text-neutral-900">{sub.plan?.name || '15-Day Free Trial'}</Text>
                    <Text className="text-[11px] text-orange-800 mt-0.5">
                      Used: {usage.listings} PG · {usage.tenants} Tenants
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-2xl font-black text-orange-600">₹0</Text>
                    <Text className="text-[10px] font-bold text-orange-700 uppercase">
                      {trialDaysLeft} {trialDaysLeft === 1 ? 'Day' : 'Days'} Left
                    </Text>
                  </View>
                </View>

                <View className="flex-row gap-2 mb-3">
                  <View className="flex-1 bg-white/90 border border-orange-100 rounded-xl p-2.5">
                    <View className="flex-row items-center gap-1 mb-0.5">
                      <Calendar size={11} color="#9ca3af" />
                      <Text className="text-[10px] font-bold text-neutral-400 uppercase">Started</Text>
                    </View>
                    <Text className="text-xs font-black text-neutral-900">{fmtDate(sub.startDate)}</Text>
                  </View>
                  <View className="flex-1 bg-white/90 border border-orange-100 rounded-xl p-2.5">
                    <View className="flex-row items-center gap-1 mb-0.5">
                      <Calendar size={11} color="#9ca3af" />
                      <Text className="text-[10px] font-bold text-neutral-400 uppercase">Expires</Text>
                    </View>
                    <Text className="text-xs font-black text-neutral-900">{fmtDate(sub.endDate)}</Text>
                  </View>
                </View>

                <View className="flex-row flex-wrap gap-1.5">
                  <View className="bg-white border border-orange-100 px-2.5 py-1 rounded-full">
                    <Text className="text-[10px] font-bold text-neutral-700">
                      {sub.plan?.maxListings === -1 ? 'Unlimited PGs' : `${sub.plan?.maxListings ?? 1} PG Listing`}
                    </Text>
                  </View>
                  <View className="bg-white border border-orange-100 px-2.5 py-1 rounded-full">
                    <Text className="text-[10px] font-bold text-neutral-700">
                      {sub.plan?.maxPhotos ?? 5} Photos
                    </Text>
                  </View>
                  <View className="bg-white border border-orange-100 px-2.5 py-1 rounded-full">
                    <Text className="text-[10px] font-bold text-neutral-700">
                      {sub.plan?.maxTenants === -1 ? 'Unlimited Tenants' : `Up to ${sub.plan?.maxTenants ?? 50} Tenants`}
                    </Text>
                  </View>
                </View>
              </View>
            ) : sub ? (
              <View className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mb-3.5" style={SHADOWS.card}>
                <View className="flex-row items-start justify-between mb-3">
                  <View className="flex-1 pr-2">
                    <View className="self-start bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 rounded-full flex-row items-center gap-1 mb-1.5">
                      <CheckCircle2 size={11} color="#15803d" />
                      <Text className="text-[10px] font-black text-emerald-800 uppercase">ACTIVE PLAN</Text>
                    </View>
                    <Text className="text-lg font-black text-neutral-900">{sub.plan?.name} Plan</Text>
                    <Text className="text-[11px] text-emerald-800 mt-0.5">
                      Used: {usage.listings} PG · {usage.tenants} Tenants
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-xl font-black text-neutral-900">₹{(sub.amount || 0).toLocaleString('en-IN')}</Text>
                    <Text className="text-[10px] font-bold text-emerald-700 uppercase">/{sub.billingCycle}</Text>
                  </View>
                </View>
                <View className="flex-row gap-2">
                  <View className="flex-1 bg-white/90 border border-emerald-100 rounded-xl p-2.5">
                    <Text className="text-[10px] font-bold text-neutral-400 uppercase">Started</Text>
                    <Text className="text-xs font-black text-neutral-900 mt-0.5">{fmtDate(sub.startDate)}</Text>
                  </View>
                  <View className="flex-1 bg-white/90 border border-emerald-100 rounded-xl p-2.5">
                    <Text className="text-[10px] font-bold text-neutral-400 uppercase">Renews On</Text>
                    <Text className="text-xs font-black text-neutral-900 mt-0.5">{fmtDate(sub.endDate)}</Text>
                  </View>
                </View>
              </View>
            ) : (
              <View className="bg-white rounded-2xl p-4 mb-3.5 border border-neutral-200/80" style={SHADOWS.card}>
                <View className="flex-row items-center gap-3">
                  <View className="w-10 h-10 rounded-xl bg-amber-50 items-center justify-center border border-amber-200">
                    <Award size={20} color="#d97706" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-black text-neutral-900">No Active Paid Plan</Text>
                    <Text className="text-xs text-neutral-500 mt-0.5">
                      Used: {usage.listings} PG · {usage.tenants} Tenants — pick a plan below to unlock full CRM access.
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* 2. Billing Cycle Pill Switcher matching Web upgrade/page.tsx */}
            {offeredCycles.length > 1 && (
              <View className="mb-3.5">
                <Text className="text-xs font-black uppercase tracking-wider text-neutral-500 mb-2 px-0.5">
                  Billing Duration
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {offeredCycles.map((c) => {
                    const isActive = cycle === c.id;
                    const maxSaving = Math.max(0, ...displayPlans.map((p) => getSavingPercent(p, c.id)));
                    return (
                      <TouchableOpacity
                        key={c.id}
                        onPress={() => setCycle(c.id)}
                        className={`mr-2 px-3.5 py-2 rounded-full border flex-row items-center gap-1.5 ${
                          isActive ? 'bg-primary-600 border-primary-600' : 'bg-white border-neutral-200'
                        }`}
                      >
                        <Text className={`text-xs font-bold ${isActive ? 'text-white' : 'text-neutral-700'}`}>
                          {c.label}
                        </Text>
                        {maxSaving > 0 && (
                          <View className={`px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20' : 'bg-emerald-50 border border-emerald-200'}`}>
                            <Text className={`text-[10px] font-extrabold ${isActive ? 'text-white' : 'text-emerald-700'}`}>
                              {maxSaving}% OFF
                            </Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {/* 3. All Subscription Plan Cards matching Web */}
            <Text className="text-sm font-black text-neutral-900 mb-2.5 px-0.5">Choose Your PGSathi Plan</Text>
            {displayPlans.map((p: any) => {
              const isSelected = activePlan ? p.id === activePlan.id : false;
              const isCurrent = sub?.status === 'ACTIVE' && sub.planId === p.id;
              const isPopular = Boolean(p.recommended || p.slug === 'pro');
              const cyclePrice = getPriceForCycle(p, effectiveCycle) ?? p.price ?? 0;
              const savingPct = getSavingPercent(p, effectiveCycle);
              const perMonth = effectiveCycleMeta.months > 1 ? Math.round(cyclePrice / effectiveCycleMeta.months) : cyclePrice;
              const features = Array.isArray(p.features)
                ? p.features.filter((f: any) => f && f.included !== false && (typeof f === 'string' || f.name))
                : [];

              return (
                <TouchableOpacity
                  key={p.id}
                  activeOpacity={0.9}
                  onPress={() => setSelectedPlanId(p.id)}
                  className={`bg-white rounded-2xl p-4 mb-3 border-2 ${
                    isSelected
                      ? 'border-primary-600'
                      : isCurrent
                      ? 'border-emerald-400'
                      : 'border-neutral-200/80'
                  }`}
                  style={SHADOWS.card}
                >
                  <View className="flex-row items-start justify-between mb-2">
                    <View className="flex-1 pr-2">
                      <View className="flex-row items-center gap-1.5 flex-wrap">
                        <Text className="text-base font-black text-neutral-900">{p.name}</Text>
                        {isPopular && (
                          <View className="bg-primary-600 px-2 py-0.5 rounded-full flex-row items-center gap-1">
                            <Star size={9} color="#fff" fill="#fff" />
                            <Text className="text-[9px] font-bold text-white uppercase">Recommended</Text>
                          </View>
                        )}
                        {p.badge && !isPopular && (
                          <View className="bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                            <Text className="text-[9px] font-bold text-amber-800">{p.badge}</Text>
                          </View>
                        )}
                        {isCurrent && (
                          <View className="bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                            <Text className="text-[9px] font-extrabold text-emerald-700 uppercase">Current Plan</Text>
                          </View>
                        )}
                      </View>
                      {p.tagline ? (
                        <Text className="text-[11px] text-neutral-500 mt-0.5">{p.tagline}</Text>
                      ) : null}
                    </View>

                    <View
                      className={`w-6 h-6 rounded-full items-center justify-center border-2 ${
                        isSelected ? 'bg-primary-600 border-primary-600' : 'border-neutral-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check size={12} color="#fff" />}
                    </View>
                  </View>

                  <View className="flex-row items-baseline gap-1.5 mb-1">
                    <Text className="text-2xl font-black text-primary-700">
                      ₹{cyclePrice.toLocaleString('en-IN')}
                    </Text>
                    <Text className="text-xs font-semibold text-neutral-400">
                      /{effectiveCycleMeta.shortLabel}
                    </Text>
                    {effectiveCycleMeta.months > 1 && (
                      <Text className="text-[11px] font-bold text-emerald-700 ml-1">
                        (₹{perMonth.toLocaleString('en-IN')}/mo{savingPct > 0 ? ` · Save ${savingPct}%` : ''})
                      </Text>
                    )}
                  </View>
                  <Text className="text-[10px] font-bold text-neutral-400 uppercase mb-2.5">GST Included</Text>

                  {/* Limits Chips */}
                  <View className="flex-row flex-wrap gap-1.5 mb-2.5">
                    <View className="bg-primary-50 border border-primary-100 px-2.5 py-1 rounded-full">
                      <Text className="text-[10px] font-bold text-primary-800">
                        {p.maxListings === -1 ? 'Unlimited PGs' : `${p.maxListings} PG${p.maxListings > 1 ? 's' : ''}`}
                      </Text>
                    </View>
                    <View className="bg-primary-50 border border-primary-100 px-2.5 py-1 rounded-full">
                      <Text className="text-[10px] font-bold text-primary-800">
                        {p.maxTenants === -1 ? 'Unlimited Tenants' : `${p.maxTenants} Tenants`}
                      </Text>
                    </View>
                    <View className="bg-primary-50 border border-primary-100 px-2.5 py-1 rounded-full">
                      <Text className="text-[10px] font-bold text-primary-800">
                        {p.maxPhotos === -1 ? 'Unlimited Photos' : `${p.maxPhotos} Photos`}
                      </Text>
                    </View>
                  </View>

                  {/* Plan Features Checklist */}
                  {features.length > 0 && (
                    <View className="pt-2 border-t border-neutral-100">
                      {features.map((feat: any, fIdx: number) => (
                        <View key={fIdx} className="flex-row items-center gap-2 mb-1">
                          <CheckCircle2 size={13} color={COLORS.success} />
                          <Text className="text-xs text-neutral-700 font-medium flex-1">
                            {typeof feat === 'string' ? feat : feat.name}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}

            {/* Optional Starter / Free Plan Card */}
            {freePlans.length > 0 && (
              <View className="mb-3">
                {freePlans.map((fp: any) => {
                  const isSelected = activePlan?.id === fp.id;
                  return (
                    <TouchableOpacity
                      key={fp.id}
                      onPress={() => setSelectedPlanId(fp.id)}
                      className={`bg-neutral-50 rounded-2xl p-3.5 border ${
                        isSelected ? 'border-primary-600' : 'border-neutral-200'
                      } flex-row items-center justify-between`}
                    >
                      <View className="flex-1 pr-2">
                        <Text className="text-sm font-black text-neutral-800">{fp.name} (₹0/mo)</Text>
                        <Text className="text-[11px] text-neutral-500">
                          {fp.maxListings} PG · {fp.maxTenants} Tenants · Basic listing only
                        </Text>
                      </View>
                      <Text className="text-xs font-bold text-primary-700">
                        {isSelected ? 'Selected' : 'Select'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* 4. Billing History */}
            <Text className="text-sm font-black text-neutral-900 mt-2 mb-2.5 px-0.5">Billing History</Text>
            {invoices.length === 0 ? (
              <View className="bg-white p-5 rounded-2xl border border-neutral-200/80 items-center mb-8" style={SHADOWS.card}>
                <Text className="text-neutral-400 text-xs font-medium">No invoices generated yet.</Text>
              </View>
            ) : (
              invoices.map((inv: any) => (
                <View
                  key={inv.id}
                  className="bg-white p-3.5 rounded-2xl mb-2.5 border border-neutral-200/80 flex-row justify-between items-center"
                  style={SHADOWS.card}
                >
                  <View>
                    <Text className="text-xs font-black text-neutral-900">
                      {inv.subscription?.plan?.name || 'Plan'} ({inv.billingCycle})
                    </Text>
                    <Text className="text-[11px] text-neutral-500 mt-0.5">
                      {fmtDate(inv.invoiceDate || inv.createdAt)}
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-sm font-black text-neutral-900">₹{(inv.amount || 0).toLocaleString('en-IN')}</Text>
                    <View className="flex-row items-center mt-0.5">
                      <CheckCircle2 size={11} color={COLORS.success} />
                      <Text className="text-[10px] font-bold text-green-700 ml-1">{inv.status}</Text>
                    </View>
                  </View>
                </View>
              ))
            )}
            <View className="h-6" />
          </ScrollView>

          {/* Sticky Bottom Purchase Bar */}
          <View className="px-4 py-3 bg-white border-t border-neutral-200">
            <View className="flex-row justify-between items-center mb-2">
              <View className="flex-1 pr-2">
                <Text className="text-xs font-bold text-neutral-900" numberOfLines={1}>
                  {activePlan ? `${activePlan.name} (${effectiveCycleMeta.label})` : 'Select a Plan'}
                </Text>
                <Text className="text-[10px] text-neutral-500">
                  {payableAmount > 0 ? 'Includes 18% GST · Instant activation' : 'No payment required'}
                </Text>
              </View>
              <Text className="text-base font-black text-primary-700">
                {activePlan ? `₹${payableAmount.toLocaleString('en-IN')}` : ''}
              </Text>
            </View>

            <TouchableOpacity
              onPress={handleCheckout}
              disabled={paying || !activePlan || isCurrentActivePlan}
              className={`py-3.5 rounded-xl flex-row items-center justify-center gap-2 ${
                isCurrentActivePlan ? 'bg-emerald-600' : paying || !activePlan ? 'bg-neutral-400' : 'bg-primary-600'
              }`}
            >
              {isCurrentActivePlan ? (
                <>
                  <ShieldCheck size={16} color="#fff" />
                  <Text className="text-white font-black text-sm">Current Active Plan</Text>
                </>
              ) : (
                <>
                  <CreditCard size={16} color="#fff" />
                  <Text className="text-white font-black text-sm">
                    {paying
                      ? 'Opening Checkout...'
                      : !activePlan
                      ? 'Select a Plan'
                      : payableAmount > 0
                      ? `Pay ₹${payableAmount.toLocaleString('en-IN')} & Activate`
                      : `Activate ${activePlan.name}`}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Pending Cashfree Payment Verification Modal */}
      <Modal visible={Boolean(pendingOrder)} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 pb-8">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-lg font-black text-neutral-900">Complete &amp; Verify Payment</Text>
              <TouchableOpacity onPress={() => setPendingOrder(null)}>
                <X size={20} color={COLORS.neutral[700]} />
              </TouchableOpacity>
            </View>

            {pendingOrder && (
              <>
                <View className="bg-primary-50 border border-primary-100 rounded-2xl p-4 mb-4">
                  <Text className="text-xs font-bold text-primary-900">
                    {pendingOrder.planName} Plan ({pendingOrder.cycle})
                  </Text>
                  <Text className="text-2xl font-black text-primary-700 mt-1">
                    ₹{pendingOrder.amount.toLocaleString('en-IN')}
                  </Text>
                  <Text className="text-[11px] text-primary-700 mt-1">Order ID: {pendingOrder.orderId}</Text>
                </View>

                <Text className="text-xs text-neutral-600 mb-4 leading-5">
                  Complete your UPI / Card payment in the Cashfree browser window, then return here to activate your plan immediately.
                </Text>

                <TouchableOpacity
                  onPress={() => verifyOrder(pendingOrder, false)}
                  disabled={verifying}
                  className="bg-primary-600 py-3.5 rounded-xl flex-row items-center justify-center gap-2 mb-2.5"
                >
                  <RefreshCw size={15} color="#fff" />
                  <Text className="text-white font-black text-sm">
                    {verifying ? 'Verifying Payment...' : 'I Completed Payment — Verify Now'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => Linking.openURL(pendingOrder.paymentUrl)}
                  className="bg-neutral-100 py-3 rounded-xl items-center"
                >
                  <Text className="text-neutral-800 font-bold text-xs">Re-open Payment Page</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
