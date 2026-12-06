import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, Modal, TextInput, FlatList } from 'react-native';
import { ChevronDown, Search, X, Check } from 'lucide-react-native';
import { COLORS } from '../theme/tokens';

interface SearchablePickerFieldProps {
  label: string;
  required?: boolean;
  value: string;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
  disabledText?: string;
  customHint?: string;
  onSelect: (val: string) => void;
}

export function SearchablePickerField({
  label,
  required,
  value,
  options,
  placeholder = 'Tap to select or type...',
  disabled = false,
  disabledText = 'Select previous field first...',
  customHint = 'Use custom value',
  onSelect,
}: SearchablePickerFieldProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.toLowerCase().includes(q));
  }, [options, query]);

  const exactMatch = options.some((o) => o.toLowerCase() === query.trim().toLowerCase());

  return (
    <View>
      <Text className="text-[11px] font-bold text-neutral-600 mb-1">
        {label} {required ? <Text className="text-red-500">*</Text> : null}
      </Text>
      <TouchableOpacity
        disabled={disabled}
        onPress={() => {
          setQuery('');
          setOpen(true);
        }}
        className={`flex-row items-center justify-between px-3.5 h-11 rounded-xl border ${
          disabled ? 'bg-neutral-100 border-neutral-200' : 'bg-neutral-50 border-neutral-200'
        }`}
      >
        <Text
          className={`text-sm font-semibold flex-1 pr-2 ${
            value ? 'text-neutral-900' : 'text-neutral-400'
          }`}
          numberOfLines={1}
        >
          {disabled ? disabledText : value || placeholder}
        </Text>
        <ChevronDown size={15} color={COLORS.neutral[400]} />
      </TouchableOpacity>

      <Modal visible={open} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[80%] pt-4 pb-6 px-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-base font-black text-neutral-900">Select {label}</Text>
              <TouchableOpacity
                onPress={() => setOpen(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 items-center justify-center"
              >
                <X size={16} color={COLORS.neutral[700]} />
              </TouchableOpacity>
            </View>

            <View className="flex-row items-center bg-neutral-100 rounded-xl px-3 h-10 mb-3">
              <Search size={15} color={COLORS.neutral[400]} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={`Search or type ${label.toLowerCase()}...`}
                placeholderTextColor={COLORS.neutral[400]}
                autoFocus
                className="flex-1 ml-2 text-sm text-neutral-900 font-semibold"
              />
              {query.length > 0 && (
                <TouchableOpacity onPress={() => setQuery('')}>
                  <X size={14} color={COLORS.neutral[400]} />
                </TouchableOpacity>
              )}
            </View>

            {query.trim().length > 0 && !exactMatch && (
              <TouchableOpacity
                onPress={() => {
                  onSelect(query.trim());
                  setOpen(false);
                }}
                className="bg-primary-50 border border-primary-200 rounded-xl p-3 mb-2.5 flex-row items-center justify-between"
              >
                <View className="flex-1 pr-2">
                  <Text className="text-xs font-black text-primary-900">
                    Use &ldquo;{query.trim()}&rdquo;
                  </Text>
                  <Text className="text-[10px] text-primary-700">{customHint}</Text>
                </View>
                <Check size={15} color={COLORS.primary[700]} />
              </TouchableOpacity>
            )}

            <FlatList
              data={filtered}
              keyExtractor={(item) => item}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const selected = item.toLowerCase() === value.toLowerCase();
                return (
                  <TouchableOpacity
                    onPress={() => {
                      onSelect(item);
                      setOpen(false);
                    }}
                    className={`py-3 px-3 rounded-xl flex-row items-center justify-between border-b border-neutral-100 ${
                      selected ? 'bg-primary-50' : ''
                    }`}
                  >
                    <Text
                      className={`text-sm ${
                        selected ? 'font-black text-primary-700' : 'font-medium text-neutral-800'
                      }`}
                    >
                      {item}
                    </Text>
                    {selected && <Check size={15} color={COLORS.primary[600]} />}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <Text className="text-center text-xs text-neutral-400 py-8">
                  Type your {label.toLowerCase()} above to use it.
                </Text>
              }
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}
