import { Pressable, Text, View } from 'react-native';

interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
}

export function SegmentedControl<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <View className="gap-1.5">
      <Text className="text-xs font-semibold text-gray-600">{label}</Text>
      <View className="flex-row gap-2">
        {options.map((opt) => {
          const isActive = opt.value === value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => onChange(opt.value)}
              className={`flex-1 py-2.5 rounded-xl items-center border ${
                isActive ? 'bg-primary-600 border-primary-600' : 'bg-gray-50 border-gray-200'
              }`}>
              <Text className={`text-sm font-semibold ${isActive ? 'text-white' : 'text-gray-700'}`}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
