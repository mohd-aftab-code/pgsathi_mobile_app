import { View, Text, SafeAreaView, FlatList, TouchableOpacity, Linking } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchManagerTenants } from '../../src/services/listingService';
import { Phone, MessageCircle, User, MapPin, IndianRupee } from 'lucide-react-native';
import { Skeleton } from '../../src/components/Skeleton';
import { format } from 'date-fns';

export default function TenantsScreen() {
  const { data: tenants, isLoading, error } = useQuery({
    queryKey: ['manager-tenants'],
    queryFn: fetchManagerTenants,
  });

  const handleCall = (phone: string) => Linking.openURL(`tel:${phone}`);
  
  const handleWhatsApp = (phone: string, name: string) => {
    const text = `Hi ${name}, this is your PG Manager.`;
    Linking.openURL(`whatsapp://send?phone=91${phone}&text=${encodeURIComponent(text)}`);
  };

  const renderTenant = ({ item }: { item: any }) => {
    // Calculate basic rent logic (if they paid this month)
    const currentMonthStr = format(new Date(), 'yyyy-MM');
    const hasPaidThisMonth = item.payments?.some((p: any) => p.forMonth === currentMonthStr && p.type === 'RENT');

    return (
      <View className="bg-white rounded-2xl shadow-sm border border-neutral-100 p-4 mb-4 flex flex-col gap-4">
        <View className="flex-row items-start justify-between">
          <View className="flex-row items-center gap-3 flex-1">
            <View className="w-12 h-12 rounded-full bg-violet-100 items-center justify-center border border-violet-200">
              <Text className="font-bold text-violet-700 text-lg">
                {item.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="flex-1 pr-2">
              <Text className="font-extrabold text-neutral-900 text-base" numberOfLines={1}>{item.name}</Text>
              <Text className="text-xs text-neutral-500 font-medium flex-row items-center mt-0.5" numberOfLines={1}>
                {item.listing?.title}
              </Text>
            </View>
          </View>
          
          <View className={`px-2 py-1 rounded border ${hasPaidThisMonth ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            <Text className={`text-[10px] font-bold uppercase tracking-wider ${hasPaidThisMonth ? 'text-green-700' : 'text-red-700'}`}>
              {hasPaidThisMonth ? 'Paid' : 'Due'}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-4 bg-neutral-50 p-3 rounded-xl border border-neutral-100">
          <View className="flex-1">
            <Text className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-1">Room/Bed</Text>
            <Text className="text-sm font-bold text-neutral-900">
              {item.bed?.room?.roomNumber ? `${item.bed.room.roomNumber} - Bed ${item.bed.bedNumber}` : 'Unassigned'}
            </Text>
          </View>
          <View className="w-px h-8 bg-neutral-200" />
          <View className="flex-1">
            <Text className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-1">Rent</Text>
            <Text className="text-sm font-bold text-neutral-900">₹{item.monthlyRent}</Text>
          </View>
        </View>

        <View className="pt-3 border-t border-neutral-100 flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <TouchableOpacity 
              onPress={() => handleCall(item.phone)}
              className="w-10 h-10 flex items-center justify-center bg-blue-50 border border-blue-100 rounded-xl"
            >
              <Phone size={16} color="#1d4ed8" />
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => handleWhatsApp(item.phone, item.name)}
              className="w-10 h-10 flex items-center justify-center bg-green-50 border border-green-100 rounded-xl"
            >
              <MessageCircle size={16} color="#15803d" />
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity className="bg-neutral-900 px-4 py-2 rounded-xl">
            <Text className="text-white font-bold text-xs">View Details</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-2">
        <Text className="text-2xl font-black text-neutral-900 mb-1">Tenants</Text>
        <Text className="text-sm text-neutral-500 mb-6">Manage all your active PG tenants.</Text>
      </View>

      {isLoading ? (
        <View className="px-5">
          {[1, 2, 3].map((key) => (
            <View key={key} className="bg-white rounded-2xl mb-4 p-4 border border-neutral-100">
              <View className="flex-row items-center gap-3 mb-4">
                <Skeleton width={48} height={48} borderRadius={24} />
                <View>
                  <Skeleton width={140} height={20} style={{ marginBottom: 4 }} />
                  <Skeleton width={100} height={14} />
                </View>
              </View>
              <Skeleton width="100%" height={60} borderRadius={12} style={{ marginBottom: 16 }} />
              <View className="flex-row justify-between pt-3 border-t border-neutral-100">
                <View className="flex-row gap-2">
                  <Skeleton width={40} height={40} borderRadius={12} />
                  <Skeleton width={40} height={40} borderRadius={12} />
                </View>
                <Skeleton width={100} height={40} borderRadius={12} />
              </View>
            </View>
          ))}
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load tenants. Please check server connection.</Text>
        </View>
      ) : (
        <FlatList
          data={tenants}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderTenant}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="bg-white rounded-3xl p-8 items-center justify-center border border-neutral-100 shadow-sm mt-10">
              <View className="w-20 h-20 bg-neutral-50 rounded-full flex items-center justify-center mb-4">
                <User size={32} color="#737373" />
              </View>
              <Text className="text-xl font-black text-neutral-900 mb-2">No active tenants</Text>
              <Text className="text-neutral-500 text-center">Add tenants from the web dashboard to see them here.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
