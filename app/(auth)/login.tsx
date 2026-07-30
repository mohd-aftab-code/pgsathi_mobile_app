import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';
import { Phone, Mail, Lock, Eye, EyeOff, Building2, User as UserIcon, ArrowRight, AlertTriangle } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { api } from '../../src/services/api';
import { useAuthStore } from '../../src/store/authStore';

type Tab = 'user' | 'manager';

export default function LoginScreen() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const [tab, setTab] = useState<Tab>('user');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [managerEmail, setManagerEmail] = useState('');
  const [managerPassword, setManagerPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUserLogin = async () => {
    if (phone.length !== 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }
    if (!password) {
      setError('Please enter your password');
      return;
    }
    setError('');
    setLoading(true);
    
    try {
      const response = await api.post('/mobile/auth/login', { phone, password });
      
      if (response.data.success) {
        const { user, token } = response.data;
        await login(user, token);
        
        if (user.role === 'OWNER') router.replace('/(owner)');
        else if (user.role === 'PARTNER') router.replace('/(partner)');
        else router.replace('/(tenant)');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleManagerLogin = async () => {
    if (!managerEmail || !managerPassword) {
      setError('Please enter your manager email and password');
      return;
    }
    setError('');
    setLoading(true);
    
    try {
      const response = await api.post('/mobile/auth/manager-login', { 
        email: managerEmail, 
        password: managerPassword 
      });
      
      if (response.data.success) {
        const { user, token } = response.data;
        await login(user, token);
        router.replace('/(manager)'); // Note: Now replacing to manager dashboard!
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Manager login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: 'center' }}>
          
          {/* Logo */}
          <View className="mb-8 items-center">
            <Image 
              source={require('../../assets/logo/logo.png')} 
              style={{ width: 140, height: 48 }} 
              resizeMode="contain" 
            />
          </View>

          {/* Heading */}
          <View className="mb-7">
            <Text className="text-3xl font-extrabold text-neutral-900 tracking-tight mb-1.5">Welcome back</Text>
            <Text className="text-sm text-neutral-500">Sign in to your PGSathi account to continue.</Text>
          </View>

          {/* Tabs */}
          <View className="flex-row bg-neutral-100 rounded-2xl p-1 mb-7">
            <TouchableOpacity
              onPress={() => { setTab('user'); setError(''); }}
              className={`flex-1 flex-col items-center py-2.5 px-1 rounded-xl ${tab === 'user' ? 'bg-white shadow-sm' : ''}`}
            >
              <UserIcon size={16} color={tab === 'user' ? '#7c3aed' : '#737373'} />
              <Text className={`text-xs font-semibold mt-1 ${tab === 'user' ? 'text-primary-600' : 'text-neutral-500'}`}>Tenant/Owner/Partner</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => { setTab('manager'); setError(''); }}
              className={`flex-1 flex-col items-center py-2.5 px-1 rounded-xl ${tab === 'manager' ? 'bg-white shadow-sm' : ''}`}
            >
              <Building2 size={16} color={tab === 'manager' ? '#7c3aed' : '#737373'} />
              <Text className={`text-xs font-semibold mt-1 ${tab === 'manager' ? 'text-primary-600' : 'text-neutral-500'}`}>Manager</Text>
            </TouchableOpacity>
          </View>

          {/* Tab description */}
          <View className="flex-row items-center bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 mb-6">
            {tab === 'user' ? <UserIcon size={14} color="#7c3aed" /> : <Building2 size={14} color="#7c3aed" />}
            <Text className="text-xs text-primary-600 font-medium ml-2 flex-1 leading-4">
              {tab === 'user' 
                ? 'For tenants, PG owners, and partners. Login with your phone number.\n(Mock: Starts with 9=Owner, 8=Partner, Else=Tenant)'
                : 'For PG staff. Use your manager email provided by your PG owner.'}
            </Text>
          </View>

          {/* Error Message */}
          {error ? (
            <View className="flex-row items-start bg-red-50 border border-red-200 p-3.5 rounded-xl mb-5">
              <AlertTriangle size={16} color="#b91c1c" className="mt-0.5" />
              <Text className="text-sm font-medium text-red-700 ml-2">{error}</Text>
            </View>
          ) : null}

          {/* ══ FORM: User Login ══════════════════════════════════ */}
          {tab === 'user' && (
            <View className="space-y-4">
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

              <View className="mb-6">
                <View className="flex-row justify-between items-center mb-1.5">
                  <Text className="text-sm font-semibold text-neutral-700">Password</Text>
                  <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
                    <Text className="text-xs text-primary-600 font-semibold">Forgot password?</Text>
                  </TouchableOpacity>
                </View>
                <View className="relative justify-center">
                  <View className="absolute left-4 z-10">
                    <Lock size={15} color="#a3a3a3" />
                  </View>
                  <TextInput
                    secureTextEntry={!showPass}
                    value={password}
                    onChangeText={setPassword}
                    className="w-full h-12 pl-11 pr-12 bg-white border-2 border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                    placeholder="Enter password"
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
                onPress={handleUserLogin}
                disabled={loading}
                className={`w-full h-12 rounded-xl flex-row items-center justify-center mb-4 ${loading ? 'bg-primary-500/60' : 'bg-primary-500'}`}
              >
                <Text className="text-white font-bold text-base mr-2">
                  {loading ? 'Signing in...' : 'Sign In'}
                </Text>
                {!loading && <ArrowRight size={16} color="white" />}
              </TouchableOpacity>

              <View className="flex-row justify-center mt-2">
                <Text className="text-sm text-neutral-500">Don't have an account? </Text>
                <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                  <Text className="text-sm font-bold text-primary-600">Register here</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* ══ FORM: Manager Login ════════════════════════════════ */}
          {tab === 'manager' && (
            <View className="space-y-4">
              <View className="mb-4">
                <Text className="text-sm font-semibold text-neutral-700 mb-1.5">Manager Email</Text>
                <View className="relative justify-center">
                  <View className="absolute left-4 z-10">
                    <Mail size={15} color="#a3a3a3" />
                  </View>
                  <TextInput
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={managerEmail}
                    onChangeText={setManagerEmail}
                    className="w-full h-12 pl-11 pr-4 bg-white border-2 border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                    placeholder="manager@yourpg.in"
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
                    value={managerPassword}
                    onChangeText={setManagerPassword}
                    className="w-full h-12 pl-11 pr-12 bg-white border-2 border-neutral-200 rounded-xl text-sm font-medium text-neutral-900"
                    placeholder="Enter your manager password"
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
                onPress={handleManagerLogin}
                disabled={loading}
                className={`w-full h-12 rounded-xl flex-row items-center justify-center mb-6 ${loading ? 'bg-neutral-900/60' : 'bg-neutral-900'}`}
              >
                {!loading && <Building2 size={16} color="white" className="mr-2" />}
                <Text className="text-white font-bold text-base">
                  {loading ? 'Signing in...' : 'Sign In as Manager'}
                </Text>
              </TouchableOpacity>

              <Text className="text-center text-xs text-neutral-400 leading-relaxed">
                Your login credentials are provided by your PG Owner.{'\n'}
                Contact your owner if you've forgotten your password.
              </Text>
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
