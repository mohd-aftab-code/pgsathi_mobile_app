import { View, Text, SafeAreaView, FlatList, TouchableOpacity, Linking } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { fetchOwnerLeads } from '../../src/services/listingService';
import { Phone, MessageCircle, Mail, ExternalLink } from 'lucide-react-native';
import { Skeleton } from '../../src/components/Skeleton';
import { formatDistanceToNow } from 'date-fns';

export default function OwnerLeads() {
  const { data: leads, isLoading, error } = useQuery({
    queryKey: ['owner-leads'],
    queryFn: fetchOwnerLeads,
  });

  const handleCall = (phone: string) => Linking.openURL(`tel:${phone}`);
  
  const handleWhatsApp = (phone: string, name: string, listingTitle: string) => {
    const text = `Hi ${name}, I am reaching out regarding your inquiry for ${listingTitle} on PGSathi.`;
    Linking.openURL(`whatsapp://send?phone=91${phone}&text=${encodeURIComponent(text)}`);
  };

  const renderLead = ({ item }: { item: any }) => {
    const isUnread = !item.isRead;
    
    return (
      <View className={`bg-white rounded-2xl shadow-sm border p-4 mb-4 flex flex-col gap-4 ${isUnread ? 'border-orange-200 bg-orange-50/30' : 'border-neutral-100'}`}>
        <View className="flex-row items-start justify-between gap-2">
          <View className="flex-row items-center gap-3">
            <View className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${isUnread ? 'bg-orange-100 text-orange-700' : 'bg-neutral-100 text-neutral-600'}`}>
              <Text className={`font-bold ${isUnread ? 'text-orange-700' : 'text-neutral-600'}`}>
                {item.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View>
              <View className="flex-row items-center gap-2">
                <Text className="font-extrabold text-neutral-900 text-base">{item.name}</Text>
                {isUnread && <View className="w-2 h-2 rounded-full bg-orange-500" />}
              </View>
              <Text className="text-xs text-neutral-500 mt-0.5 font-medium">
                {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
              </Text>
            </View>
          </View>
          
          <View className="bg-neutral-100 px-2 py-1 rounded border border-neutral-200">
            <Text className="text-[10px] font-bold text-neutral-700 uppercase tracking-wider">{item.status}</Text>
          </View>
        </View>

        <View className="space-y-1.5">
          <View className="flex-row items-center gap-1.5 mb-1">
            <Text className="text-neutral-900 font-bold text-sm" numberOfLines={1}>{item.listing?.title}</Text>
            <ExternalLink size={14} color="#737373" />
          </View>
          {item.message && (
            <View className="bg-neutral-50 p-2 rounded-lg border border-neutral-100">
              <Text className="text-xs text-neutral-500 italic" numberOfLines={2}>"{item.message}"</Text>
            </View>
          )}
        </View>

        <View className="pt-3 border-t border-neutral-100 flex-row items-center justify-between gap-2">
          <View className="flex-row items-center gap-2">
            <TouchableOpacity 
              onPress={() => handleCall(item.phone)}
              className="w-10 h-10 flex items-center justify-center bg-blue-50 border border-blue-100 rounded-xl"
            >
              <Phone size={16} color="#1d4ed8" />
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => handleWhatsApp(item.phone, item.name, item.listing?.title || 'our PG')}
              className="w-10 h-10 flex items-center justify-center bg-green-50 border border-green-100 rounded-xl"
            >
              <MessageCircle size={16} color="#15803d" />
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity className="bg-neutral-900 px-4 py-2 rounded-xl">
            <Text className="text-white font-bold text-xs">Update Status</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-2">
        <Text className="text-2xl font-black text-neutral-900 mb-1">Leads</Text>
        <Text className="text-sm text-neutral-500 mb-6">Manage tenant inquiries and scheduled visits.</Text>
      </View>

      {isLoading ? (
        <View className="px-5">
          {[1, 2, 3].map((key) => (
            <View key={key} className="bg-white rounded-2xl mb-4 p-4 border border-neutral-100">
              <View className="flex-row items-center gap-3 mb-4">
                <Skeleton width={40} height={40} borderRadius={20} />
                <View>
                  <Skeleton width={120} height={20} style={{ marginBottom: 4 }} />
                  <Skeleton width={80} height={14} />
                </View>
              </View>
              <Skeleton width="80%" height={16} style={{ marginBottom: 16 }} />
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
          <Text className="text-red-500 text-center font-bold">Failed to load leads. Please check server connection.</Text>
        </View>
      ) : (
        <FlatList
          data={leads}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderLead}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="bg-white rounded-3xl p-8 items-center justify-center border border-neutral-100 shadow-sm mt-10">
              <View className="w-20 h-20 bg-neutral-50 rounded-full flex items-center justify-center mb-4">
                <Mail size={32} color="#737373" />
              </View>
              <Text className="text-xl font-black text-neutral-900 mb-2">No leads found</Text>
              <Text className="text-neutral-500 text-center">You haven't received any leads yet.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
