import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { UtensilsCrossed, Edit2, X } from 'lucide-react-native';
import { fetchManageMess, updateManageMess } from '../../../../src/services/ownerService';
import { extractErrorMessage } from '../../../../src/services/api';
import { ScreenHeader } from '../../../../src/components';
import { SHADOWS } from '../../../../src/theme/tokens';

const DAYS = [
  { id: 1, label: 'Monday' },
  { id: 2, label: 'Tuesday' },
  { id: 3, label: 'Wednesday' },
  { id: 4, label: 'Thursday' },
  { id: 5, label: 'Friday' },
  { id: 6, label: 'Saturday' },
  { id: 0, label: 'Sunday' },
];

export default function MessMenu() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [editingDay, setEditingDay] = useState<number | null>(null);
  const [breakfast, setBreakfast] = useState('');
  const [lunch, setLunch] = useState('');
  const [snacks, setSnacks] = useState('');
  const [dinner, setDinner] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: menuItems, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['pg-mess-menu', id],
    queryFn: () => fetchManageMess(id as string),
    enabled: !!id,
  });

  const getMenuForDay = (dayId: number) =>
    menuItems?.find((m: any) => m.dayOfWeek === dayId);

  const openEditDay = (dayId: number) => {
    const existing = getMenuForDay(dayId);
    setEditingDay(dayId);
    setBreakfast(existing?.breakfast || '');
    setLunch(existing?.lunch || '');
    setSnacks(existing?.snacks || '');
    setDinner(existing?.dinner || '');
  };

  const handleSaveDay = async () => {
    if (editingDay === null) return;
    setSaving(true);
    try {
      await updateManageMess(parseInt(id as string, 10), [
        {
          dayOfWeek: editingDay,
          breakfast: breakfast.trim() || null,
          lunch: lunch.trim() || null,
          snacks: snacks.trim() || null,
          dinner: dinner.trim() || null,
        },
      ]);
      setEditingDay(null);
      queryClient.invalidateQueries({ queryKey: ['pg-mess-menu', id] });
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update mess menu'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={['top']}>
      <ScreenHeader title="Mess Menu" subtitle="Weekly breakfast, lunch, snacks & dinner" />

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#ea580c" />
        </View>
      ) : error ? (
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-red-500 text-center font-bold">Failed to load mess menu.</Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-5 pt-5"
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} />}
        >
          {DAYS.map((day) => {
            const menu = getMenuForDay(day.id);
            return (
              <View key={day.id} className="bg-white p-4 rounded-2xl mb-4 border border-neutral-200/80" style={SHADOWS.card}>
                <View className="flex-row items-center justify-between mb-3">
                  <View className="flex-row items-center">
                    <UtensilsCrossed size={16} color="#ea580c" />
                    <Text className="text-lg font-bold text-neutral-900 ml-2">{day.label}</Text>
                  </View>
                  <TouchableOpacity onPress={() => openEditDay(day.id)} className="bg-orange-50 p-2 rounded-xl">
                    <Edit2 size={16} color="#ea580c" />
                  </TouchableOpacity>
                </View>

                <View className="bg-neutral-50 rounded-xl p-3 border border-neutral-100 gap-2">
                  <Text className="text-xs text-neutral-700"><Text className="font-bold">Breakfast:</Text> {menu?.breakfast || 'Not set'}</Text>
                  <Text className="text-xs text-neutral-700"><Text className="font-bold">Lunch:</Text> {menu?.lunch || 'Not set'}</Text>
                  <Text className="text-xs text-neutral-700"><Text className="font-bold">Snacks:</Text> {menu?.snacks || 'Not set'}</Text>
                  <Text className="text-xs text-neutral-700"><Text className="font-bold">Dinner:</Text> {menu?.dinner || 'Not set'}</Text>
                </View>
              </View>
            );
          })}
          <View className="h-10" />
        </ScrollView>
      )}

      <Modal visible={editingDay !== null} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-black text-neutral-900">
                Edit {editingDay !== null ? DAYS.find((d) => d.id === editingDay)?.label : ''} Menu
              </Text>
              <TouchableOpacity onPress={() => setEditingDay(null)}><X size={22} color="#171717" /></TouchableOpacity>
            </View>
            <TextInput value={breakfast} onChangeText={setBreakfast} placeholder="Breakfast" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <TextInput value={lunch} onChangeText={setLunch} placeholder="Lunch" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <TextInput value={snacks} onChangeText={setSnacks} placeholder="Snacks" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-3" />
            <TextInput value={dinner} onChangeText={setDinner} placeholder="Dinner" className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 mb-5" />
            <TouchableOpacity onPress={handleSaveDay} disabled={saving} className="bg-orange-600 py-3.5 rounded-xl items-center">
              <Text className="text-white font-bold">{saving ? 'Saving...' : 'Save Day Menu'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
