import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Switch, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Save } from 'lucide-react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchPartnerProfile, updatePartnerProfile } from '../../src/services/partnerService';
import { extractErrorMessage } from '../../src/services/api';

export default function PartnerSettingsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['partner-profile'],
    queryFn: fetchPartnerProfile,
  });

  const [panNumber, setPanNumber] = useState('');
  const [upiId, setUpiId] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankAccountNo, setBankAccountNo] = useState('');
  const [bankIfsc, setBankIfsc] = useState('');
  const [notifyInApp, setNotifyInApp] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyWhatsapp, setNotifyWhatsapp] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setPanNumber(profile.panNumber || '');
      setUpiId(profile.upiId || '');
      setBankName(profile.bankName || '');
      setBankAccountNo(profile.bankAccountNo || '');
      setBankIfsc(profile.bankIfsc || '');
      if (profile.settings) {
        setNotifyInApp(!!profile.settings.notifyInApp);
        setNotifyEmail(!!profile.settings.notifyEmail);
        setNotifyWhatsapp(!!profile.settings.notifyWhatsapp);
      }
    }
  }, [profile]);

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      await updatePartnerProfile('payout', {
        panNumber,
        upiId,
        bankName,
        bankAccountNo,
        bankIfsc,
      });
      await updatePartnerProfile('settings', {
        notifyInApp,
        notifyEmail,
        notifyWhatsapp,
      });
      queryClient.invalidateQueries({ queryKey: ['partner-profile'] });
      queryClient.invalidateQueries({ queryKey: ['partner-earnings'] });
      Alert.alert('Saved', 'Bank, UPI & notification settings updated.');
    } catch (err: any) {
      Alert.alert('Error', extractErrorMessage(err, 'Failed to update settings'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-neutral-50">
      <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <ArrowLeft size={24} color="#171717" />
        </TouchableOpacity>
        <Text className="text-xl font-black text-neutral-900">Payout & Settings</Text>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#7c3aed" />
        </View>
      ) : (
        <>
          <ScrollView className="flex-1 p-5" showsVerticalScrollIndicator={false}>
            <Text className="text-base font-black text-neutral-900 mb-3">Bank & PAN Details (for Payouts)</Text>

            <TextInput value={panNumber} onChangeText={setPanNumber} autoCapitalize="characters" placeholder="PAN Number" className="bg-white border border-neutral-200 rounded-xl px-4 h-12 mb-3" />
            <TextInput value={upiId} onChangeText={setUpiId} autoCapitalize="none" placeholder="UPI ID (e.g. name@upi)" className="bg-white border border-neutral-200 rounded-xl px-4 h-12 mb-3" />
            <TextInput value={bankName} onChangeText={setBankName} placeholder="Bank Name" className="bg-white border border-neutral-200 rounded-xl px-4 h-12 mb-3" />
            <TextInput value={bankAccountNo} onChangeText={setBankAccountNo} keyboardType="numeric" placeholder="Bank Account Number" className="bg-white border border-neutral-200 rounded-xl px-4 h-12 mb-3" />
            <TextInput value={bankIfsc} onChangeText={setBankIfsc} autoCapitalize="characters" placeholder="IFSC Code" className="bg-white border border-neutral-200 rounded-xl px-4 h-12 mb-6" />

            <Text className="text-base font-black text-neutral-900 mb-3">Notification Preferences</Text>
            <View className="bg-white rounded-2xl p-4 border border-neutral-200 mb-3 flex-row justify-between items-center">
              <Text className="font-bold text-neutral-900">In-App Alerts</Text>
              <Switch value={notifyInApp} onValueChange={setNotifyInApp} />
            </View>
            <View className="bg-white rounded-2xl p-4 border border-neutral-200 mb-3 flex-row justify-between items-center">
              <Text className="font-bold text-neutral-900">Email Notifications</Text>
              <Switch value={notifyEmail} onValueChange={setNotifyEmail} />
            </View>
            <View className="bg-white rounded-2xl p-4 border border-neutral-200 mb-6 flex-row justify-between items-center">
              <Text className="font-bold text-neutral-900">WhatsApp Updates</Text>
              <Switch value={notifyWhatsapp} onValueChange={setNotifyWhatsapp} />
            </View>
          </ScrollView>

          <View className="p-5 border-t border-neutral-200 bg-white">
            <TouchableOpacity
              onPress={handleSaveAll}
              disabled={saving}
              className="bg-neutral-900 h-13 py-3.5 rounded-xl flex-row items-center justify-center gap-2"
            >
              <Save size={18} color="#fff" />
              <Text className="text-white font-bold text-base">{saving ? 'Saving...' : 'Save Settings'}</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
