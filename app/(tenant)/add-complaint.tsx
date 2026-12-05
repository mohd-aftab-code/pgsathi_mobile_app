import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Send } from 'lucide-react-native';
import { useQueryClient } from '@tanstack/react-query';
import { submitTenantComplaint } from '../../src/services/listingService';
import { extractErrorMessage } from '../../src/services/api';
import { ScreenHeader } from '../../src/components';
import { COLORS, SHADOWS } from '../../src/theme/tokens';

export default function AddComplaint() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('PLUMBING');
  const [isLoading, setIsLoading] = useState(false);

  const complaintTypes = [
    { label: 'Plumbing', value: 'PLUMBING' },
    { label: 'Electrical', value: 'ELECTRICAL' },
    { label: 'Food / Mess', value: 'FOOD' },
    { label: 'Internet / WiFi', value: 'INTERNET' },
    { label: 'Cleaning', value: 'CLEANING' },
    { label: 'Other', value: 'OTHER' },
  ];

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a complaint title');
      return;
    }

    setIsLoading(true);
    try {
      await submitTenantComplaint({
        title: title.trim(),
        description: description.trim() || undefined,
        category,
      });
      queryClient.invalidateQueries({ queryKey: ['tenant-complaints'] });
      queryClient.invalidateQueries({ queryKey: ['tenant-dashboard'] });
      Alert.alert('Success', 'Your complaint has been registered.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to submit complaint'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-canvas">
      <ScreenHeader title="Raise Complaint" subtitle="Report plumbing, WiFi, food or room issues" />

      <ScrollView className="flex-1 px-5 pt-5" showsVerticalScrollIndicator={false}>
        <View className="bg-white rounded-2xl p-4 border border-neutral-200/80 mb-5" style={SHADOWS.card}>
          <Text className="text-sm font-bold text-neutral-700 mb-2.5">Category</Text>
          <View className="flex-row flex-wrap gap-2 mb-5">
            {complaintTypes.map((cat) => (
              <TouchableOpacity
                key={cat.value}
                onPress={() => setCategory(cat.value)}
                className={`px-3.5 py-2 rounded-xl border ${category === cat.value ? 'bg-primary-600 border-primary-600' : 'bg-neutral-50 border-neutral-200'}`}
              >
                <Text className={`font-bold text-xs ${category === cat.value ? 'text-white' : 'text-neutral-600'}`}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View className="mb-4">
            <Text className="text-sm font-bold text-neutral-700 mb-2">Issue Title</Text>
            <TextInput
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900"
              placeholder="e.g., Tap is leaking"
              placeholderTextColor={COLORS.neutral[400]}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View>
            <Text className="text-sm font-bold text-neutral-700 mb-2">Description (Optional)</Text>
            <TextInput
              className="bg-neutral-50 border border-neutral-200 rounded-xl px-4 py-3 text-neutral-900 min-h-[100px]"
              placeholder="Please provide more details about the issue..."
              placeholderTextColor={COLORS.neutral[400]}
              multiline
              textAlignVertical="top"
              value={description}
              onChangeText={setDescription}
            />
          </View>
        </View>
      </ScrollView>

      <View className="p-5 border-t border-neutral-200 bg-white">
        <TouchableOpacity
          className={`px-6 py-4 rounded-xl items-center flex-row justify-center gap-2 ${isLoading ? 'bg-neutral-400' : 'bg-primary-600'}`}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          <Send size={18} color="#fff" />
          <Text className="text-white font-bold text-base">
            {isLoading ? 'Submitting...' : 'Submit Request'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
