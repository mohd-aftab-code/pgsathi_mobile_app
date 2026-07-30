import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';
import { Phone, Lock, Mail, Eye, EyeOff, AlertCircle } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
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
  const [phoneError, setPhoneError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const clearErrors = () => {
    setError('');
    setPhoneError('');
    setEmailError('');
    setPasswordError('');
  };

  const handleUserLogin = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    clearErrors();
    let hasError = false;

    if (phone.length !== 10) {
      setPhoneError('Please enter a valid 10-digit phone number');
      hasError = true;
    }
    if (!password) {
      setPasswordError('Please enter your password');
      hasError = true;
    }
    if (hasError) return;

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
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    clearErrors();
    let hasError = false;

    if (!managerEmail) {
      setEmailError('Please enter your manager email');
      hasError = true;
    }
    if (!managerPassword) {
      setPasswordError('Please enter your password');
      hasError = true;
    }
    if (hasError) return;

    setLoading(true);
    
    try {
      const response = await api.post('/mobile/auth/manager-login', { 
        email: managerEmail, 
        password: managerPassword 
      });
      
      if (response.data.success) {
        const { user, token } = response.data;
        await login(user, token);
        router.replace('/(manager)');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Manager login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 28, paddingTop: 40, paddingBottom: 24, justifyContent: 'center' }}>
          
          {/* Top Illustration or Logo Area */}
          <View className="mb-10 items-center">
            <Image 
              source={require('../../assets/logo/logo.png')} 
              style={{ width: 160, height: 60 }} 
              resizeMode="contain" 
            />
          </View>

          {/* Heading */}
          <View className="mb-8">
            <Text className="text-[28px] font-bold text-gray-900 tracking-tight mb-2">
              Log in to your account
            </Text>
            <Text className="text-base text-gray-500">
              Welcome back! Please enter your details.
            </Text>
          </View>

          {/* Segmented Control Tabs */}
          <View className="flex-row bg-gray-100 rounded-lg p-1 mb-8">
            <TouchableOpacity
              onPress={() => { 
                Haptics.selectionAsync();
                setTab('user'); 
                clearErrors(); 
              }}
              activeOpacity={0.8}
              className={`flex-1 py-3 items-center rounded-md ${tab === 'user' ? 'bg-white shadow-sm' : ''}`}
            >
              <Text className={`text-sm font-semibold ${tab === 'user' ? 'text-gray-900' : 'text-gray-500'}`}>User / Owner</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => { 
                Haptics.selectionAsync();
                setTab('manager'); 
                clearErrors(); 
              }}
              activeOpacity={0.8}
              className={`flex-1 py-3 items-center rounded-md ${tab === 'manager' ? 'bg-white shadow-sm' : ''}`}
            >
              <Text className={`text-sm font-semibold ${tab === 'manager' ? 'text-gray-900' : 'text-gray-500'}`}>Staff / Manager</Text>
            </TouchableOpacity>
          </View>

          {/* General Error Message */}
          {error ? (
            <View className="flex-row items-center bg-red-50 p-4 rounded-lg mb-6 border border-red-100">
              <AlertCircle size={20} color="#ef4444" />
              <Text className="text-sm text-red-600 font-medium ml-2 flex-1">{error}</Text>
            </View>
          ) : null}

          {/* ══ FORM: User Login ══════════════════════════════════ */}
          {tab === 'user' && (
            <View>
              <View className="mb-5">
                <Text className="text-sm font-medium text-gray-700 mb-2">Phone number</Text>
                <View className={`flex-row items-center bg-gray-50 border rounded-lg h-14 px-4 ${phoneError ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}>
                  <Phone size={20} color={phoneError ? "#ef4444" : "#6b7280"} />
                  <Text className={`font-medium ml-2 mr-1 text-base ${phoneError ? 'text-red-500' : 'text-gray-500'}`}>+91</Text>
                  <View className={`w-[1px] h-6 mx-2 ${phoneError ? 'bg-red-200' : 'bg-gray-300'}`} />
                  <TextInput
                    keyboardType="numeric"
                    maxLength={10}
                    value={phone}
                    onChangeText={(t) => { setPhone(t.replace(/\D/g, '')); setPhoneError(''); }}
                    className="flex-1 text-base text-gray-900 font-medium"
                    placeholder="Enter 10 digits"
                    placeholderTextColor={phoneError ? "#f87171" : "#9ca3af"}
                  />
                </View>
                {phoneError ? <Text className="text-xs text-red-500 mt-1.5 ml-1">{phoneError}</Text> : null}
              </View>

              <View className="mb-6">
                <Text className="text-sm font-medium text-gray-700 mb-2">Password</Text>
                <View className={`flex-row items-center bg-gray-50 border rounded-lg h-14 px-4 ${passwordError ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}>
                  <Lock size={20} color={passwordError ? "#ef4444" : "#6b7280"} />
                  <View className={`w-[1px] h-6 mx-3 ${passwordError ? 'bg-red-200' : 'bg-gray-300'}`} />
                  <TextInput
                    secureTextEntry={!showPass}
                    value={password}
                    onChangeText={(t) => { setPassword(t); setPasswordError(''); }}
                    className="flex-1 text-base text-gray-900 font-medium"
                    placeholder="Enter password"
                    placeholderTextColor={passwordError ? "#f87171" : "#9ca3af"}
                  />
                  <TouchableOpacity onPress={() => { Haptics.selectionAsync(); setShowPass(!showPass); }} className="p-1">
                    {showPass ? (
                      <EyeOff size={22} color={passwordError ? "#ef4444" : "#6b7280"} />
                    ) : (
                      <Eye size={22} color={passwordError ? "#ef4444" : "#6b7280"} />
                    )}
                  </TouchableOpacity>
                </View>
                {passwordError ? <Text className="text-xs text-red-500 mt-1.5 ml-1">{passwordError}</Text> : null}
              </View>

              <View className="flex-row justify-end mb-8">
                <TouchableOpacity onPress={() => router.push('/(auth)/forgot-password')}>
                  <Text className="text-sm font-semibold text-indigo-600">Forgot password?</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={handleUserLogin}
                disabled={loading}
                activeOpacity={0.8}
                className={`w-full h-14 rounded-lg items-center justify-center ${loading ? 'bg-indigo-400 opacity-80' : 'bg-indigo-600'}`}
              >
                <Text className="text-white font-bold text-base">
                  {loading ? 'Signing in...' : 'Sign in'}
                </Text>
              </TouchableOpacity>

              <View className="flex-row justify-center mt-6">
                <Text className="text-sm text-gray-600">Don't have an account? </Text>
                <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                  <Text className="text-sm font-bold text-indigo-600">Sign up</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* ══ FORM: Manager Login ════════════════════════════════ */}
          {tab === 'manager' && (
            <View>
              <View className="mb-5">
                <Text className="text-sm font-medium text-gray-700 mb-2">Email address</Text>
                <View className={`flex-row items-center bg-gray-50 border rounded-lg h-14 px-4 ${emailError ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}>
                  <Mail size={20} color={emailError ? "#ef4444" : "#6b7280"} />
                  <View className={`w-[1px] h-6 mx-3 ${emailError ? 'bg-red-200' : 'bg-gray-300'}`} />
                  <TextInput
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={managerEmail}
                    onChangeText={(t) => { setManagerEmail(t); setEmailError(''); }}
                    className="flex-1 text-base text-gray-900 font-medium"
                    placeholder="manager@yourpg.in"
                    placeholderTextColor={emailError ? "#f87171" : "#9ca3af"}
                  />
                </View>
                {emailError ? <Text className="text-xs text-red-500 mt-1.5 ml-1">{emailError}</Text> : null}
              </View>

              <View className="mb-6">
                <Text className="text-sm font-medium text-gray-700 mb-2">Password</Text>
                <View className={`flex-row items-center bg-gray-50 border rounded-lg h-14 px-4 ${passwordError ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}>
                  <Lock size={20} color={passwordError ? "#ef4444" : "#6b7280"} />
                  <View className={`w-[1px] h-6 mx-3 ${passwordError ? 'bg-red-200' : 'bg-gray-300'}`} />
                  <TextInput
                    secureTextEntry={!showPass}
                    value={managerPassword}
                    onChangeText={(t) => { setManagerPassword(t); setPasswordError(''); }}
                    className="flex-1 text-base text-gray-900 font-medium"
                    placeholder="Enter password"
                    placeholderTextColor={passwordError ? "#f87171" : "#9ca3af"}
                  />
                  <TouchableOpacity onPress={() => { Haptics.selectionAsync(); setShowPass(!showPass); }} className="p-1">
                    {showPass ? (
                      <EyeOff size={22} color={passwordError ? "#ef4444" : "#6b7280"} />
                    ) : (
                      <Eye size={22} color={passwordError ? "#ef4444" : "#6b7280"} />
                    )}
                  </TouchableOpacity>
                </View>
                {passwordError ? <Text className="text-xs text-red-500 mt-1.5 ml-1">{passwordError}</Text> : null}
              </View>
              
              <View className="flex-row justify-end mb-8">
                <TouchableOpacity onPress={() => {}}>
                  <Text className="text-sm font-semibold text-indigo-600">Contact Admin</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={handleManagerLogin}
                disabled={loading}
                activeOpacity={0.8}
                className={`w-full h-14 rounded-lg items-center justify-center ${loading ? 'bg-gray-700 opacity-80' : 'bg-gray-900'}`}
              >
                <Text className="text-white font-bold text-base">
                  {loading ? 'Signing in...' : 'Sign in as Manager'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
