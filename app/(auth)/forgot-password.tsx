import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';
import { Phone, ArrowLeft, ArrowRight, ShieldCheck, AlertTriangle } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleReset = () => {
    if (phone.length !== 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }
    setError('');
    setLoading(true);
    
    // Mock API call for resetting password
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
    }, 1500);
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24 }}>
          
          <TouchableOpacity 
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-white items-center justify-center border border-neutral-200 mb-8 mt-2 shadow-sm"
          >
            <ArrowLeft size={20} color="#171717" />
          </TouchableOpacity>

          <View className="mb-8">
            <Text className="text-3xl font-extrabold text-neutral-900 tracking-tight mb-2">Reset Password</Text>
            <Text className="text-sm text-neutral-500 leading-relaxed">
              Enter the phone number associated with your account. We will send you an OTP to reset your password.
            </Text>
          </View>

          {error ? (
            <View className="flex-row items-start bg-red-50 border border-red-200 p-3.5 rounded-xl mb-6">
              <AlertTriangle size={16} color="#b91c1c" className="mt-0.5" />
              <Text className="text-sm font-medium text-red-700 ml-2">{error}</Text>
            </View>
          ) : null}

          {success ? (
            <View className="bg-white rounded-3xl p-8 items-center border border-neutral-100 shadow-sm mt-4">
              <View className="w-20 h-20 bg-green-50 rounded-full items-center justify-center mb-6 border border-green-100">
                <ShieldCheck size={40} color="#15803d" />
              </View>
              <Text className="text-xl font-black text-neutral-900 mb-2 text-center">Check your phone</Text>
              <Text className="text-neutral-500 text-center mb-8 leading-relaxed">
                We've sent a 6-digit OTP to +91 {phone}. Please use it to create a new password.
              </Text>
              
              <TouchableOpacity
                onPress={() => router.replace('/(auth)/login')}
                className="w-full h-12 bg-primary-600 rounded-xl flex-row items-center justify-center"
              >
                <Text className="text-white font-bold text-base">Back to Login</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="space-y-4">
              <View className="mb-6">
                <Text className="text-sm font-semibold text-neutral-700 mb-1.5">Phone Number</Text>
                <View className="relative justify-center">
                  <View className="absolute left-4 z-10 flex-row items-center border-r border-neutral-300 pr-2">
                    <Phone size={15} color="#a3a3a3" />
                    <Text className="text-neutral-500 text-sm font-semibold ml-1">+91</Text>
                  </View>
                  <TextInput
                    keyboardType="numeric"
                    maxLength={10}
                    value={phone}
                    onChangeText={(t) => setPhone(t.replace(/\D/g, ''))}
                    className="w-full h-12 pl-[84px] pr-4 bg-white border-2 border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                    placeholder="Enter 10-digit number"
                    placeholderTextColor="#a3a3a3"
                  />
                </View>
              </View>

              <TouchableOpacity
                onPress={handleReset}
                disabled={loading}
                className={`w-full h-12 rounded-xl flex-row items-center justify-center ${loading ? 'bg-primary-500/60' : 'bg-primary-500'}`}
              >
                <Text className="text-white font-bold text-base mr-2">
                  {loading ? 'Sending OTP...' : 'Send OTP'}
                </Text>
                {!loading && <ArrowRight size={16} color="white" />}
              </TouchableOpacity>
            </View>
          )}
          
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
