import { View, Text, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, MapPin, Calendar, CalendarClock, Building2, CreditCard, Clock } from 'lucide-react-native';

export default function TenantBookings() {
  const router = useRouter();

  // Mock past and current bookings based on the web app's DB structure
  const bookings = [
    {
      id: '1',
      status: 'ACTIVE',
      checkInDate: 'May 2026',
      monthlyRent: 5000,
      rentDueDay: 5,
      listing: { title: 'Sunshine PG', locality: 'Hinjewadi', city: 'Pune' },
      room: { name: '102' },
      bed: { name: 'B' }
    },
    {
      id: '2',
      status: 'PAST',
      checkInDate: 'Jan 2025',
      monthlyRent: 4500,
      rentDueDay: 1,
      listing: { title: 'Comfort Stay PG', locality: 'Koramangala', city: 'Bangalore' },
      room: { name: '205' },
      bed: { name: 'A' }
    }
  ];

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <Text className="text-xl font-black text-neutral-900 flex-1">My Bookings</Text>
      </View>

      <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
        {bookings.map((booking) => (
          <View key={booking.id} className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-sm mb-5">
            <View className="p-5">
              {/* Header tags */}
              <View className="flex-row items-center gap-3 mb-3">
                <View className={`px-3 py-1 rounded-lg ${
                  booking.status === 'ACTIVE' ? 'bg-green-100' : 'bg-neutral-100'
                }`}>
                  <Text className={`text-xs font-bold uppercase tracking-wider ${
                    booking.status === 'ACTIVE' ? 'text-green-700' : 'text-neutral-700'
                  }`}>
                    {booking.status}
                  </Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <Calendar size={14} color="#737373" />
                  <Text className="text-sm text-neutral-500 font-medium">Joined {booking.checkInDate}</Text>
                </View>
              </View>

              {/* Title & Location */}
              <Text className="text-xl font-bold text-neutral-900 mb-1">{booking.listing.title}</Text>
              <View className="flex-row items-center gap-1.5 mb-4">
                <MapPin size={14} color="#737373" />
                <Text className="text-neutral-500 text-sm">
                  {booking.listing.locality}, {booking.listing.city}
                </Text>
              </View>

              {/* Stats Grid */}
              <View className="flex-row flex-wrap gap-x-6 gap-y-4 bg-neutral-50 p-4 rounded-xl border border-neutral-100 mb-4">
                <View>
                  <Text className="text-xs text-neutral-500 font-medium mb-0.5">Room</Text>
                  <View className="flex-row items-center gap-1.5">
                    <Building2 size={14} color="#8b5cf6" />
                    <Text className="font-bold text-neutral-900">{booking.room.name}</Text>
                  </View>
                </View>
                <View>
                  <Text className="text-xs text-neutral-500 font-medium mb-0.5">Bed</Text>
                  <Text className="font-bold text-neutral-900 ml-1">{booking.bed.name}</Text>
                </View>
                <View>
                  <Text className="text-xs text-neutral-500 font-medium mb-0.5">Monthly Rent</Text>
                  <View className="flex-row items-center gap-1.5">
                    <CreditCard size={14} color="#8b5cf6" />
                    <Text className="font-bold text-neutral-900">₹{booking.monthlyRent}</Text>
                  </View>
                </View>
                <View>
                  <Text className="text-xs text-neutral-500 font-medium mb-0.5">Rent Due</Text>
                  <View className="flex-row items-center gap-1.5">
                    <Clock size={14} color="#f97316" />
                    <Text className="font-bold text-neutral-900">{booking.rentDueDay}th</Text>
                  </View>
                </View>
              </View>

              {/* Actions */}
              <View className="flex-row gap-3 mt-2">
                <TouchableOpacity 
                  className="flex-1 bg-neutral-900 py-3 rounded-xl items-center shadow-sm"
                  onPress={() => router.push('/(tenant)/rent')}
                >
                  <Text className="text-white font-medium text-sm">View Receipts</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
}
