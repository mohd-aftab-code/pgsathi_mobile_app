import { View, Text, ScrollView, Image, TouchableOpacity, SafeAreaView, Linking, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { fetchListingById } from '../../../src/services/listingService';
import { ArrowLeft, MapPin, CheckCircle, Wifi, Car, Utensils, Shirt, Brush, IndianRupee } from 'lucide-react-native';
import { Skeleton } from '../../../src/components/Skeleton';

const amenityIcons: Record<string, any> = {
  wifi: Wifi, parking: Car, food: Utensils, laundry: Shirt, cleaning: Brush
};

export default function ListingDetails() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { data: pg, isLoading, error } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => fetchListingById(id as string),
  });

  const handleContact = () => {
    if (!pg?.owner?.phone) {
      Alert.alert('Not Available', 'Owner contact details are not available right now.');
      return;
    }
    
    Alert.alert(
      'Contact Owner',
      `How would you like to contact ${pg.owner.name || 'the owner'}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Call',
          onPress: () => Linking.openURL(`tel:${pg.owner.phone}`),
        },
        {
          text: 'WhatsApp',
          onPress: () => Linking.openURL(`whatsapp://send?phone=91${pg.owner.phone}&text=Hi, I am interested in ${pg.title} listed on PGSathi.`),
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-white">
        {/* Header Image Skeleton */}
        <Skeleton height={288} borderRadius={0} />
        <View className="p-5 -mt-6 bg-white rounded-t-3xl shadow-sm">
          {/* Badges Skeleton */}
          <View className="flex-row gap-2 mb-3">
            <Skeleton width={80} height={24} borderRadius={12} />
            <Skeleton width={70} height={24} borderRadius={12} />
          </View>
          {/* Title Skeleton */}
          <Skeleton width="80%" height={32} style={{ marginBottom: 8 }} />
          <Skeleton width="60%" height={16} style={{ marginBottom: 24 }} />
          {/* Pricing Box Skeleton */}
          <Skeleton width="100%" height={90} borderRadius={16} style={{ marginBottom: 24 }} />
          {/* Description Skeleton */}
          <Skeleton width="40%" height={20} style={{ marginBottom: 12 }} />
          <Skeleton width="100%" height={14} style={{ marginBottom: 8 }} />
          <Skeleton width="100%" height={14} style={{ marginBottom: 8 }} />
          <Skeleton width="80%" height={14} />
        </View>
      </View>
    );
  }

  if (error || !pg) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center">
        <Text className="text-red-500 font-bold mb-4">Error loading details</Text>
        <TouchableOpacity onPress={() => router.back()} className="bg-primary-600 px-6 py-2 rounded-lg">
          <Text className="text-white font-bold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const imageUrl = pg.photos && pg.photos.length > 0 ? pg.photos[0].url : 'https://placehold.co/600x400/e2e8f0/64748b?text=No+Image';
  const location = `${pg.locality?.name || ''}, ${pg.city?.name || ''}`.replace(/^, /, '');
  const genderLabel = pg.genderAllowed === "BOYS" ? "Boys" : pg.genderAllowed === "GIRLS" ? "Girls" : "Co-ed";

  return (
    <View className="flex-1 bg-white">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header Image */}
        <View className="relative w-full h-72 bg-neutral-200">
          <Image source={{ uri: imageUrl }} className="w-full h-full" resizeMode="cover" />
          
          <TouchableOpacity 
            onPress={() => router.back()}
            className="absolute top-12 left-4 w-10 h-10 bg-white/90 rounded-full items-center justify-center shadow-sm"
          >
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View className="p-5 -mt-6 bg-white rounded-t-3xl shadow-sm">
          {/* Badges */}
          <View className="flex-row flex-wrap gap-2 mb-3">
            <View className={`px-3 py-1 rounded-full ${pg.genderAllowed === 'BOYS' ? 'bg-blue-100' : pg.genderAllowed === 'GIRLS' ? 'bg-pink-100' : 'bg-purple-100'}`}>
              <Text className={`text-xs font-bold ${pg.genderAllowed === 'BOYS' ? 'text-blue-700' : pg.genderAllowed === 'GIRLS' ? 'text-pink-700' : 'text-purple-700'}`}>
                {genderLabel} PG
              </Text>
            </View>
            <View className="bg-green-100 px-3 py-1 rounded-full flex-row items-center">
              <CheckCircle size={12} color="#15803d" />
              <Text className="text-xs font-bold text-green-700 ml-1">Verified</Text>
            </View>
          </View>

          {/* Title */}
          <Text className="text-2xl font-black text-neutral-900 mb-2">{pg.title}</Text>
          <View className="flex-row items-center mb-6">
            <MapPin size={16} color="#f97316" />
            <Text className="text-sm text-neutral-500 ml-1 flex-1">{pg.address}, {location} - {pg.pincode}</Text>
          </View>

          {/* Pricing Box */}
          <View className="bg-primary-50 rounded-2xl p-5 mb-6 border border-primary-100">
            <View className="flex-row justify-between items-end">
              <View>
                <Text className="text-xs text-neutral-500 mb-1">Starting from</Text>
                <View className="flex-row items-end">
                  <IndianRupee size={24} color="#7c3aed" className="mb-0.5" />
                  <Text className="text-3xl font-black text-primary-700 leading-none">{pg.priceMin}</Text>
                  <Text className="text-sm text-neutral-500 ml-1 mb-1">/mo</Text>
                </View>
              </View>
              {pg.securityDeposit > 0 && (
                <View>
                  <Text className="text-xs text-neutral-500 mb-1">Security Deposit</Text>
                  <Text className="text-lg font-bold text-neutral-800 text-right">₹{pg.securityDeposit}</Text>
                </View>
              )}
            </View>
          </View>

          {/* Description */}
          {pg.description && (
            <View className="mb-6">
              <Text className="text-lg font-bold text-neutral-900 mb-3">About this PG</Text>
              <Text className="text-sm text-neutral-600 leading-6">{pg.description}</Text>
            </View>
          )}

          {/* Amenities */}
          {pg.amenities && pg.amenities.length > 0 && (
            <View className="mb-6 pb-20">
              <Text className="text-lg font-bold text-neutral-900 mb-3">Amenities</Text>
              <View className="flex-row flex-wrap gap-2">
                {pg.amenities.map(({ amenity }: any) => {
                  const Icon = amenityIcons[amenity.slug] || CheckCircle;
                  return (
                    <View key={amenity.id} className="flex-row items-center gap-1.5 bg-neutral-50 px-3 py-2 rounded-xl border border-neutral-200">
                      <Icon size={16} color="#737373" />
                      <Text className="text-sm font-medium text-neutral-700">{amenity.name}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-neutral-200 p-4 shadow-lg flex-row items-center justify-between">
        <View>
          <Text className="text-xs text-neutral-500 font-medium">Rent starts from</Text>
          <Text className="text-xl font-black text-primary-700">₹{pg.priceMin}</Text>
        </View>
        <TouchableOpacity onPress={handleContact} className="bg-green-600 px-6 py-3.5 rounded-xl">
          <Text className="text-white font-bold text-base">Contact Owner</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
