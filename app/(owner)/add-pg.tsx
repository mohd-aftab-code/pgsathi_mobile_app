import React, { useState } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { ArrowLeft, MapPin, Building2, Users, IndianRupee, ImagePlus, CheckCircle2 } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function AddPGScreen() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  
  // Form State
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [locality, setLocality] = useState('');
  const [gender, setGender] = useState('BOYS'); // BOYS, GIRLS, COED
  const [minRent, setMinRent] = useState('');
  const [maxRent, setMaxRent] = useState('');

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else {
      // Submit form
      setTimeout(() => {
        router.back();
      }, 1000);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View className="px-5 pt-6 pb-4 flex-row items-center border-b border-neutral-200 bg-white">
          <TouchableOpacity onPress={() => step > 1 ? setStep(step - 1) : router.back()} className="mr-3">
            <ArrowLeft size={24} color="#171717" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-black text-neutral-900">List New PG</Text>
            <Text className="text-xs text-neutral-500 font-medium">Step {step} of 3</Text>
          </View>
        </View>
        
        {/* Progress Bar */}
        <View className="h-1 bg-neutral-200 w-full">
          <View className="h-full bg-primary-600" style={{ width: `${(step / 3) * 100}%` }} />
        </View>

        <ScrollView className="flex-1" contentContainerStyle={{ padding: 24 }}>
          
          {step === 1 && (
            <View className="space-y-6">
              <View>
                <Text className="text-2xl font-black text-neutral-900 mb-2">Basic Details</Text>
                <Text className="text-sm text-neutral-500 mb-6">Let's start with the name and location of your property.</Text>
              </View>

              <View className="space-y-4">
                <View>
                  <Text className="text-sm font-bold text-neutral-700 mb-2">Property Name</Text>
                  <View className="relative justify-center">
                    <View className="absolute left-4 z-10"><Building2 size={18} color="#a3a3a3" /></View>
                    <TextInput
                      value={name}
                      onChangeText={setName}
                      className="w-full h-14 pl-12 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900 focus:border-primary-500"
                      placeholder="e.g. Sunrise PG for Boys"
                      placeholderTextColor="#a3a3a3"
                    />
                  </View>
                </View>

                <View>
                  <Text className="text-sm font-bold text-neutral-700 mb-2">City</Text>
                  <View className="relative justify-center">
                    <View className="absolute left-4 z-10"><MapPin size={18} color="#a3a3a3" /></View>
                    <TextInput
                      value={city}
                      onChangeText={setCity}
                      className="w-full h-14 pl-12 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900 focus:border-primary-500"
                      placeholder="e.g. Bangalore"
                      placeholderTextColor="#a3a3a3"
                    />
                  </View>
                </View>

                <View>
                  <Text className="text-sm font-bold text-neutral-700 mb-2">Locality / Area</Text>
                  <View className="relative justify-center">
                    <View className="absolute left-4 z-10"><MapPin size={18} color="#a3a3a3" /></View>
                    <TextInput
                      value={locality}
                      onChangeText={setLocality}
                      className="w-full h-14 pl-12 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900 focus:border-primary-500"
                      placeholder="e.g. Koramangala"
                      placeholderTextColor="#a3a3a3"
                    />
                  </View>
                </View>
              </View>
            </View>
          )}

          {step === 2 && (
            <View className="space-y-6">
              <View>
                <Text className="text-2xl font-black text-neutral-900 mb-2">Target Audience & Rent</Text>
                <Text className="text-sm text-neutral-500 mb-6">Who is this PG for and what are the rent ranges?</Text>
              </View>

              <View className="space-y-6">
                <View>
                  <Text className="text-sm font-bold text-neutral-700 mb-3">Gender Allowed</Text>
                  <View className="flex-row gap-3">
                    {['BOYS', 'GIRLS', 'COED'].map((g) => (
                      <TouchableOpacity
                        key={g}
                        onPress={() => setGender(g)}
                        className={`flex-1 py-3 items-center rounded-xl border ${gender === g ? 'bg-primary-50 border-primary-500' : 'bg-white border-neutral-200'}`}
                      >
                        <Text className={`font-bold text-sm ${gender === g ? 'text-primary-700' : 'text-neutral-500'}`}>{g}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View className="flex-row gap-4">
                  <View className="flex-1">
                    <Text className="text-sm font-bold text-neutral-700 mb-2">Min Rent</Text>
                    <View className="relative justify-center">
                      <View className="absolute left-4 z-10"><IndianRupee size={16} color="#a3a3a3" /></View>
                      <TextInput
                        keyboardType="numeric"
                        value={minRent}
                        onChangeText={setMinRent}
                        className="w-full h-14 pl-11 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900 focus:border-primary-500"
                        placeholder="4000"
                      />
                    </View>
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-bold text-neutral-700 mb-2">Max Rent</Text>
                    <View className="relative justify-center">
                      <View className="absolute left-4 z-10"><IndianRupee size={16} color="#a3a3a3" /></View>
                      <TextInput
                        keyboardType="numeric"
                        value={maxRent}
                        onChangeText={setMaxRent}
                        className="w-full h-14 pl-11 pr-4 bg-white border border-neutral-200 rounded-xl text-sm font-medium text-neutral-900 focus:border-primary-500"
                        placeholder="12000"
                      />
                    </View>
                  </View>
                </View>
              </View>
            </View>
          )}

          {step === 3 && (
            <View className="space-y-6">
              <View>
                <Text className="text-2xl font-black text-neutral-900 mb-2">Photos & Amenities</Text>
                <Text className="text-sm text-neutral-500 mb-6">Make your listing stand out with good photos.</Text>
              </View>

              <TouchableOpacity className="w-full h-40 bg-neutral-100 border-2 border-dashed border-neutral-300 rounded-2xl items-center justify-center">
                <ImagePlus size={32} color="#a3a3a3" className="mb-2" />
                <Text className="text-neutral-500 font-semibold">Tap to upload photos</Text>
                <Text className="text-neutral-400 text-xs mt-1">Upload at least 3 photos</Text>
              </TouchableOpacity>

              <View className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex-row items-start mt-4">
                <CheckCircle2 size={20} color="#3b82f6" className="mr-2" />
                <Text className="text-sm text-blue-800 flex-1 leading-5">
                  You can add detailed amenities and room inventory after the PG is created, from the Manage PG section.
                </Text>
              </View>
            </View>
          )}

        </ScrollView>

        <View className="p-5 border-t border-neutral-200 bg-white">
          <TouchableOpacity
            onPress={handleNext}
            className="w-full h-14 bg-neutral-900 rounded-xl items-center justify-center"
          >
            <Text className="text-white font-bold text-lg">{step === 3 ? 'Publish Listing' : 'Continue'}</Text>
          </TouchableOpacity>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
