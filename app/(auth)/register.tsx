import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';
import { Phone, Mail, Lock, User as UserIcon, Eye, EyeOff, ArrowRight, AlertTriangle, Building2, Handshake } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import { useAuthStore } from '../../src/store/authStore';

type Role = 'TENANT' | 'OWNER' | 'PARTNER';

export default function RegisterScreen() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const [role, setRole] = useState<Role>('TENANT');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = () => {
    if (!name.trim()) return setError('Please enter your name');
    if (phone.length !== 10) return setError('Please enter a valid 10-digit phone number');
    if (!password) return setError('Please enter a password');
    
    setError('');
    setLoading(true);
    // Mock API call
    setTimeout(async () => {
      setLoading(false);
      await login({ id: '1', name, phone, role }, 'mock-token-123');
      if (role === 'OWNER') router.replace('/(owner)');
      else if (role === 'PARTNER') router.replace('/(partner)');
      else router.replace('/(tenant)');
    }, 1500);
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: 'center' }}>
          
          <View className="mb-8 items-center mt-10">
            <Image 
              source={require('../../assets/logo/logo.png')} 
              style={{ width: 140, height: 48 }} 
              resizeMode="contain" 
            />
          </View>

          <View className="mb-8">
            <Text className="text-3xl font-extrabold text-neutral-900 tracking-tight mb-1.5">Create Account</Text>
            <Text className="text-sm text-neutral-500">Join PGSathi to find your perfect stay.</Text>
          </View>

          {error ? (
            <View className="flex-row items-start bg-red-50 border border-red-200 p-3.5 rounded-xl mb-5">
              <AlertTriangle size={16} color="#b91c1c" className="mt-0.5" />
              <Text className="text-sm font-medium text-red-700 ml-2">{error}</Text>
            </View>
          ) : null}

          {/* Role Selection Tabs */}
          <View className="flex-row bg-neutral-100 rounded-2xl p-1 mb-7">
            <TouchableOpacity
              onPress={() => setRole('TENANT')}
              className={`flex-1 flex-col items-center py-2.5 px-1 rounded-xl ${role === 'TENANT' ? 'bg-white shadow-sm' : ''}`}
            >
              <UserIcon size={16} color={role === 'TENANT' ? '#7c3aed' : '#737373'} />
              <Text className={`text-xs font-semibold mt-1 ${role === 'TENANT' ? 'text-primary-600' : 'text-neutral-500'}`}>Tenant</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setRole('OWNER')}
              className={`flex-1 flex-col items-center py-2.5 px-1 rounded-xl ${role === 'OWNER' ? 'bg-white shadow-sm' : ''}`}
            >
              <Building2 size={16} color={role === 'OWNER' ? '#7c3aed' : '#737373'} />
              <Text className={`text-xs font-semibold mt-1 ${role === 'OWNER' ? 'text-primary-600' : 'text-neutral-500'}`}>Owner</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setRole('PARTNER')}
              className={`flex-1 flex-col items-center py-2.5 px-1 rounded-xl ${role === 'PARTNER' ? 'bg-white shadow-sm' : ''}`}
            >
              <Handshake size={16} color={role === 'PARTNER' ? '#7c3aed' : '#737373'} />
              <Text className={`text-xs font-semibold mt-1 ${role === 'PARTNER' ? 'text-primary-600' : 'text-neutral-500'}`}>Partner</Text>
            </TouchableOpacity>
          </View>

          <View className="space-y-4 mb-8">
            
            <View className="mb-4">
              <Text className="text-sm font-semibold text-neutral-700 mb-1.5">Full Name</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10">
                  <UserIcon size={15} color="#a3a3a3" />
                </View>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  className="w-full h-12 pl-11 pr-4 bg-white border-2 border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                  placeholder="John Doe"
                  placeholderTextColor="#a3a3a3"
                />
              </View>
            </View>

            <View className="mb-4">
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

            <View className="mb-4">
              <Text className="text-sm font-semibold text-neutral-700 mb-1.5">Email (Optional)</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10">
                  <Mail size={15} color="#a3a3a3" />
                </View>
                <TextInput
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                  className="w-full h-12 pl-11 pr-4 bg-white border-2 border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                  placeholder="name@example.com"
                  placeholderTextColor="#a3a3a3"
                />
              </View>
            </View>

            <View className="mb-6">
              <Text className="text-sm font-semibold text-neutral-700 mb-1.5">Password</Text>
              <View className="relative justify-center">
                <View className="absolute left-4 z-10">
                  <Lock size={15} color="#a3a3a3" />
                </View>
                <TextInput
                  secureTextEntry={!showPass}
                  value={password}
                  onChangeText={setPassword}
                  className="w-full h-12 pl-11 pr-12 bg-white border-2 border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                  placeholder="Create password"
                  placeholderTextColor="#a3a3a3"
                />
                <TouchableOpacity 
                  onPress={() => setShowPass(!showPass)}
                  className="absolute right-4 z-10"
                >
                  {showPass ? <EyeOff size={16} color="#a3a3a3" /> : <Eye size={16} color="#a3a3a3" />}
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              onPress={handleRegister}
              disabled={loading}
              className={`w-full h-12 rounded-xl flex-row items-center justify-center ${loading ? 'bg-primary-500/60' : 'bg-primary-500'}`}
            >
              <Text className="text-white font-bold text-base mr-2">
                {loading ? 'Creating account...' : 'Create Account'}
              </Text>
              {!loading && <ArrowRight size={16} color="white" />}
            </TouchableOpacity>

          </View>

          <View className="flex-row justify-center mt-2">
            <Text className="text-sm text-neutral-500">Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
              <Text className="text-sm font-bold text-primary-600">Login</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
