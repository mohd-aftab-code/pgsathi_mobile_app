import { View, Text, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Bed, Users, Receipt, AlertCircle, TrendingUp, UserPlus, FileText, Bell, MessageSquare, BarChart3, Settings } from 'lucide-react-native';

export default function ManagePGDashboard() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const menuItems = [
    {
      title: 'Rooms & Beds',
      description: 'Manage room configurations and beds',
      icon: <Bed size={24} color="#7c3aed" />,
      route: `/(owner)/manage/${id}/rooms`,
      color: 'bg-purple-50',
    },
    {
      title: 'Tenants',
      description: 'View and manage active tenants',
      icon: <Users size={24} color="#2563eb" />,
      route: `/(owner)/tenants?listingId=${id}`,
      color: 'bg-blue-50',
    },
    {
      title: 'Rent & Bills',
      description: 'Generate bills and track payments',
      icon: <Receipt size={24} color="#16a34a" />,
      route: `/(owner)/manage/${id}/bills`,
      color: 'bg-green-50',
    },
    {
      title: 'Add Tenant',
      description: 'Onboard a new tenant to this PG',
      icon: <UserPlus size={24} color="#ea580c" />,
      route: `/(owner)/manage/${id}/add-tenant`,
      color: 'bg-orange-50',
    },
    {
      title: 'Complaints',
      description: 'Resolve tenant issues',
      icon: <AlertCircle size={24} color="#dc2626" />,
      route: `/(owner)/complaints?listingId=${id}`,
      color: 'bg-red-50',
    },
    {
      title: 'Payments',
      description: 'Track incoming payments',
      icon: <Receipt size={24} color="#2563eb" />,
      route: `/(owner)/manage/${id}/payments`,
      color: 'bg-blue-50',
    },
    {
      title: 'Expenses',
      description: 'Log daily PG expenses',
      icon: <TrendingUp size={24} color="#0891b2" />,
      route: `/(owner)/manage/${id}/expenses`,
      color: 'bg-cyan-50',
    },
    {
      title: 'Mess Menu',
      description: 'Manage weekly food menu',
      icon: <AlertCircle size={24} color="#ea580c" />,
      route: `/(owner)/manage/${id}/mess`,
      color: 'bg-orange-50',
    },
    {
      title: 'Announcements',
      description: 'Broadcast notices to tenants',
      icon: <AlertCircle size={24} color="#7c3aed" />,
      route: `/(owner)/manage/${id}/announcements`,
      color: 'bg-purple-50',
    },
    {
      title: 'Staff',
      description: 'Manage PG staff and salaries',
      icon: <Users size={24} color="#4f46e5" />,
      route: `/(owner)/manage/${id}/staff`,
      color: 'bg-indigo-50',
    },
    {
      title: 'Documents',
      description: 'View agreements & KYC docs',
      icon: <FileText size={24} color="#d97706" />,
      route: `/(owner)/manage/${id}/documents`,
      color: 'bg-amber-50',
    },
    {
      title: 'Reminders',
      description: 'Send payment alerts',
      icon: <MessageSquare size={24} color="#059669" />,
      route: `/(owner)/manage/${id}/reminders`,
      color: 'bg-emerald-50',
    },
    {
      title: 'Reports',
      description: 'Analytics & summaries',
      icon: <BarChart3 size={24} color="#0284c7" />,
      route: `/(owner)/manage/${id}/reports`,
      color: 'bg-sky-50',
    },
    {
      title: 'Notifications',
      description: 'PG activity feed',
      icon: <Bell size={24} color="#e11d48" />,
      route: `/(owner)/manage/${id}/notifications`,
      color: 'bg-rose-50',
    },
    {
      title: 'Settings',
      description: 'Configure PG rules',
      icon: <Settings size={24} color="#475569" />,
      route: `/(owner)/manage/${id}/settings`,
      color: 'bg-slate-50',
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <View>
          <Text className="text-xl font-black text-neutral-900">Manage PG</Text>
          <Text className="text-xs text-neutral-500 font-medium">Listing ID: {id}</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-5 pt-6" showsVerticalScrollIndicator={false}>
        <View className="flex-row flex-wrap justify-between">
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              className="w-[48%] bg-white rounded-2xl p-4 mb-4 border border-neutral-100 shadow-sm"
              onPress={() => router.push(item.route as any)}
            >
              <View className={`w-12 h-12 rounded-full ${item.color} flex items-center justify-center mb-3`}>
                {item.icon}
              </View>
              <Text className="font-bold text-neutral-900 mb-1">{item.title}</Text>
              <Text className="text-xs text-neutral-500 leading-tight">{item.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  );
}
