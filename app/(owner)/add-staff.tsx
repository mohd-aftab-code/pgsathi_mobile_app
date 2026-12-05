import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, User, Phone, Mail, Lock, IndianRupee, ShieldCheck } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { createManageStaff } from '../../src/services/ownerService';
import { extractErrorMessage } from '../../src/services/api';

const ROLES = ['MANAGER', 'CARETAKER', 'COOK', 'GUARD', 'CLEANER'] as const;

export default function AddStaffScreen() {
  const router = useRouter();
  const { listingId } = useLocalSearchParams();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [salary, setSalary] = useState('');
  const [role, setRole] = useState<(typeof ROLES)[number]>('MANAGER');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) return Alert.alert('Required', 'Please enter staff name.');
    if (role === 'MANAGER' && (!email.trim() || password.length < 6)) {
      return Alert.alert('Manager Login Required', 'Enter email and at least 6-character password for manager app login.');
    }

    setSaving(true);
    try {
      await createManageStaff({
        name: name.trim(),
        phone: phone.trim() || undefined,
        role,
        salary: parseInt(salary || '0', 10) || 0,
        listingId: listingId ? parseInt(listingId as string, 10) : undefined,
        loginEmail: role === 'MANAGER' ? email.trim().toLowerCase() : undefined,
        loginPassword: role === 'MANAGER' ? password : undefined,
      });
      queryClient.invalidateQueries({ queryKey: ['pg-staff'] });
      Alert.alert('Staff Added', `${name} added as ${role}.`, [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to add staff'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-neutral-50">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-black text-neutral-900">Add Staff</Text>
            <Text className="text-xs text-neutral-500 font-medium">Add manager, caretaker, cook or guard</Text>
          </View>
        </View>

        <ScrollView className="flex-1" contentContainerStyle={{ padding: 20 }}>
          <View className="items-center mb-6">
            <View className="w-16 h-16 bg-blue-50 rounded-full items-center justify-center mb-3 border border-blue-100">
              <ShieldCheck size={28} color="#3b82f6" />
            </View>
            <Text className="text-base font-bold text-neutral-900">Staff & Team Access</Text>
          </View>

          <Text className="text-xs font-bold text-neutral-700 mb-2">Role *</Text>
          <View className="flex-row flex-wrap gap-2 mb-4">
            {ROLES.map((r) => (
              <TouchableOpacity
                key={r}
                onPress={() => setRole(r)}
                className={`px-3.5 py-2 rounded-xl border ${role === r ? 'bg-violet-600 border-violet-600' : 'bg-white border-neutral-200'}`}
              >
                <Text className={`font-bold text-xs ${role === r ? 'text-white' : 'text-neutral-600'}`}>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text className="text-xs font-bold text-neutral-700 mb-1.5">Full Name *</Text>
          <View className="flex-row items-center bg-white border border-neutral-200 rounded-xl px-4 h-12 mb-4">
            <User size={16} color="#a3a3a3" />
            <TextInput value={name} onChangeText={setName} placeholder="Rahul Kumar" className="flex-1 ml-3" />
          </View>

          <View className="flex-row gap-3 mb-4">
            <View className="flex-1">
              <Text className="text-xs font-bold text-neutral-700 mb-1.5">Phone</Text>
              <View className="flex-row items-center bg-white border border-neutral-200 rounded-xl px-3 h-12">
                <Phone size={15} color="#a3a3a3" />
                <TextInput keyboardType="numeric" maxLength={10} value={phone} onChangeText={setPhone} placeholder="9876543210" className="flex-1 ml-2" />
              </View>
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold text-neutral-700 mb-1.5">Monthly Salary (₹)</Text>
              <View className="flex-row items-center bg-white border border-neutral-200 rounded-xl px-3 h-12">
                <IndianRupee size={15} color="#a3a3a3" />
                <TextInput keyboardType="numeric" value={salary} onChangeText={setSalary} placeholder="12000" className="flex-1 ml-1" />
              </View>
            </View>
          </View>

          {role === 'MANAGER' && (
            <>
              <Text className="text-xs font-bold text-neutral-700 mb-1.5">Manager Login Email *</Text>
              <View className="flex-row items-center bg-white border border-neutral-200 rounded-xl px-4 h-12 mb-4">
                <Mail size={16} color="#a3a3a3" />
                <TextInput keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} placeholder="manager@pg.in" className="flex-1 ml-3" />
              </View>

              <Text className="text-xs font-bold text-neutral-700 mb-1.5">Manager Password *</Text>
              <View className="flex-row items-center bg-white border border-neutral-200 rounded-xl px-4 h-12 mb-6">
                <Lock size={16} color="#a3a3a3" />
                <TextInput secureTextEntry value={password} onChangeText={setPassword} placeholder="Min 6 chars" className="flex-1 ml-3" />
              </View>
            </>
          )}

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={saving}
            className={`w-full h-13 py-3.5 rounded-xl items-center justify-center mt-2 ${saving ? 'bg-neutral-400' : 'bg-neutral-900'}`}
          >
            <Text className="text-white font-bold text-base">{saving ? 'Adding...' : 'Add Staff Member'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
