import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
  Image,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  Building2,
  ChevronDown,
  Check,
  Search,
  X,
  Plus,
  Layers,
  MapPin,
} from 'lucide-react-native';
import { fetchOwnerListings } from '../services/ownerService';
import { resolveImageUrl } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { useOwnerStore } from '../store/ownerStore';
import { StatusBadge } from './StatusBadge';
import { COLORS, SHADOWS } from '../theme/tokens';

interface PropertySwitcherProps {
  variant?: 'pill' | 'bar' | 'headerTitle';
  allowAll?: boolean;
  valueId?: number;
  onSelectProperty?: (listing: any | null) => void;
  showChips?: boolean;
}

export function PropertySwitcher({
  variant = 'bar',
  allowAll = true,
  valueId,
  onSelectProperty,
  showChips = true,
}: PropertySwitcherProps) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const {
    selectedListingId: storeListingId,
    setSelectedListingId,
    hydrated,
    hydrateSelectedListing,
  } = useOwnerStore();

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!hydrated) hydrateSelectedListing();
  }, [hydrated]);

  const { data: listings = [] } = useQuery({
    queryKey: ['owner-listings'],
    queryFn: fetchOwnerListings,
    enabled: isAuthenticated,
  });

  const activeId = valueId !== undefined ? valueId : storeListingId;
  const activeListing = useMemo(
    () => listings.find((l: any) => l.id === activeId),
    [listings, activeId]
  );

  // If stored ID no longer exists in owner's listings (e.g. switched account), clear it
  useEffect(() => {
    if (listings.length > 0 && activeId !== undefined && !activeListing && valueId === undefined) {
      setSelectedListingId(undefined);
    }
  }, [listings, activeId, activeListing, valueId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return listings;
    return listings.filter(
      (l: any) =>
        String(l.title || '').toLowerCase().includes(q) ||
        String(l.city?.name || '').toLowerCase().includes(q) ||
        String(l.address || '').toLowerCase().includes(q)
    );
  }, [listings, search]);

  const handleChoose = (listing: any | null) => {
    if (onSelectProperty) {
      onSelectProperty(listing);
    } else {
      setSelectedListingId(listing ? listing.id : undefined);
    }
    setOpen(false);
    setSearch('');
  };

  if (listings.length === 0) return null;

  const displayLabel = activeListing
    ? activeListing.title
    : allowAll
    ? `All PGs (${listings.length})`
    : listings[0]?.title || 'Select PG';

  return (
    <>
      {variant === 'headerTitle' ? (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setOpen(true)}
          className="flex-row items-center gap-1"
        >
          <Text className="text-[17px] font-black text-neutral-900 tracking-tight" numberOfLines={1}>
            {displayLabel}
          </Text>
          {listings.length > 1 && (
            <View className="w-5 h-5 rounded-full bg-primary-50 border border-primary-200 items-center justify-center">
              <ChevronDown size={12} color={COLORS.primary[700]} />
            </View>
          )}
        </TouchableOpacity>
      ) : variant === 'pill' ? (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setOpen(true)}
          className="bg-primary-50 border border-primary-200 px-2.5 py-1 rounded-full flex-row items-center gap-1"
        >
          <Building2 size={12} color={COLORS.primary[700]} />
          <Text className="text-[11px] font-bold text-primary-700 max-w-[115px]" numberOfLines={1}>
            {activeListing ? activeListing.title : `All (${listings.length})`}
          </Text>
          <ChevronDown size={12} color={COLORS.primary[700]} />
        </TouchableOpacity>
      ) : (
        <View className="bg-white border-b border-neutral-100 px-3.5 py-2 flex-row items-center justify-between gap-2">
          {showChips && listings.length > 1 ? (
            <>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-1">
                {allowAll && (
                  <TouchableOpacity
                    onPress={() => handleChoose(null)}
                    className={`px-2.5 py-1 rounded-full mr-1.5 border ${
                      activeId === undefined ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                    }`}
                  >
                    <Text className={`text-[11px] font-bold ${activeId === undefined ? 'text-white' : 'text-neutral-600'}`}>
                      All ({listings.length})
                    </Text>
                  </TouchableOpacity>
                )}
                {listings.map((l: any) => {
                  const isSel = activeId === l.id;
                  return (
                    <TouchableOpacity
                      key={l.id}
                      onPress={() => handleChoose(l)}
                      className={`px-2.5 py-1 rounded-full mr-1.5 border ${
                        isSel ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'
                      }`}
                    >
                      <Text className={`text-[11px] font-bold ${isSel ? 'text-white' : 'text-neutral-600'}`} numberOfLines={1}>
                        {l.title}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setOpen(true)}
                className="w-7 h-7 rounded-full bg-primary-50 border border-primary-200 items-center justify-center shrink-0"
              >
                <ChevronDown size={13} color={COLORS.primary[700]} />
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setOpen(true)}
              className="flex-1 flex-row items-center justify-between bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-1.5"
            >
              <View className="flex-row items-center gap-1.5 flex-1 pr-2">
                {activeListing ? (
                  <Building2 size={13} color={COLORS.primary[700]} />
                ) : (
                  <Layers size={13} color={COLORS.primary[700]} />
                )}
                <Text className="text-[11px] font-bold text-neutral-900" numberOfLines={1}>
                  {displayLabel}
                </Text>
              </View>
              <ChevronDown size={13} color={COLORS.neutral[500]} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Property Switcher Modal Sheet */}
      <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-canvas rounded-t-3xl pt-4 pb-6 px-5 max-h-[82%]">
            <View className="w-10 h-1 bg-neutral-300 rounded-full self-center mb-4" />
            <View className="flex-row items-center justify-between mb-3">
              <View>
                <Text className="text-lg font-black text-neutral-900">Switch Property</Text>
                <Text className="text-xs text-neutral-500">
                  Manage {listings.length} PG{listings.length === 1 ? '' : 's'} from one place
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setOpen(false)}
                className="w-9 h-9 rounded-full bg-white border border-neutral-200 items-center justify-center"
              >
                <X size={18} color={COLORS.neutral[700]} />
              </TouchableOpacity>
            </View>

            {listings.length >= 4 && (
              <View className="flex-row items-center bg-white border border-neutral-200 rounded-2xl px-3.5 h-11 mb-3">
                <Search size={15} color={COLORS.neutral[400]} />
                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Search property name or city..."
                  placeholderTextColor={COLORS.neutral[400]}
                  className="flex-1 ml-2 text-sm text-neutral-900"
                />
              </View>
            )}

            <FlatList
              data={filtered}
              keyExtractor={(item) => String(item.id)}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={
                allowAll ? (
                  <TouchableOpacity
                    onPress={() => handleChoose(null)}
                    className={`bg-white p-4 rounded-2xl mb-3 border-2 flex-row items-center justify-between ${
                      activeId === undefined ? 'border-primary-600' : 'border-neutral-200/80'
                    }`}
                    style={SHADOWS.card}
                  >
                    <View className="flex-row items-center flex-1 pr-2">
                      <View className="w-11 h-11 rounded-xl bg-primary-50 border border-primary-100 items-center justify-center mr-3">
                        <Layers size={20} color={COLORS.primary[600]} />
                      </View>
                      <View className="flex-1">
                        <Text className="text-sm font-black text-neutral-900">All Properties (Combined)</Text>
                        <Text className="text-xs text-neutral-500 mt-0.5">
                          View combined occupancy, rent &amp; alerts across {listings.length} PGs
                        </Text>
                      </View>
                    </View>
                    <View
                      className={`w-6 h-6 rounded-full items-center justify-center border-2 ${
                        activeId === undefined ? 'bg-primary-600 border-primary-600' : 'border-neutral-300'
                      }`}
                    >
                      {activeId === undefined && <Check size={13} color="#fff" />}
                    </View>
                  </TouchableOpacity>
                ) : undefined
              }
              renderItem={({ item }) => {
                const isSelected = activeId === item.id;
                const thumb = resolveImageUrl(item.photos?.[0]?.url);
                return (
                  <TouchableOpacity
                    onPress={() => handleChoose(item)}
                    className={`bg-white p-3.5 rounded-2xl mb-2.5 border-2 flex-row items-center justify-between ${
                      isSelected ? 'border-primary-600' : 'border-neutral-200/80'
                    }`}
                    style={SHADOWS.card}
                  >
                    <View className="flex-row items-center flex-1 pr-2">
                      {thumb ? (
                        <Image
                          source={{ uri: thumb }}
                          className="w-12 h-12 rounded-xl bg-neutral-100 mr-3"
                          resizeMode="cover"
                        />
                      ) : (
                        <View className="w-12 h-12 rounded-xl bg-primary-50 border border-primary-100 items-center justify-center mr-3">
                          <Building2 size={20} color={COLORS.primary[600]} />
                        </View>
                      )}
                      <View className="flex-1">
                        <View className="flex-row items-center gap-2 mb-0.5">
                          <Text className="text-sm font-black text-neutral-900 flex-1" numberOfLines={1}>
                            {item.title}
                          </Text>
                          <StatusBadge label={item.status || 'ACTIVE'} />
                        </View>
                        <View className="flex-row items-center gap-1">
                          <MapPin size={11} color={COLORS.neutral[400]} />
                          <Text className="text-xs text-neutral-500 flex-1" numberOfLines={1}>
                            {item.city?.name || item.address || 'PG Property'} • ₹{(item.priceMin || 0).toLocaleString('en-IN')}+/mo
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View
                      className={`w-6 h-6 rounded-full items-center justify-center border-2 ml-2 ${
                        isSelected ? 'bg-primary-600 border-primary-600' : 'border-neutral-300'
                      }`}
                    >
                      {isSelected && <Check size={13} color="#fff" />}
                    </View>
                  </TouchableOpacity>
                );
              }}
            />

            <TouchableOpacity
              onPress={() => {
                setOpen(false);
                router.push('/(owner)/add-pg');
              }}
              className="mt-3 bg-primary-600 py-3.5 rounded-2xl flex-row items-center justify-center gap-2"
            >
              <Plus size={17} color="#fff" />
              <Text className="text-white font-black text-sm">Add New Property / Branch</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}
