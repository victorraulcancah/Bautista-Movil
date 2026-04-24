import { View, TextInput, TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SearchInputProps extends TextInputProps {
  value: string;
  onChangeText: (text: string) => void;
}

export function SearchInput({ value, onChangeText, placeholder = "Buscar...", ...props }: SearchInputProps) {
  return (
    <View className="flex-row items-center bg-white mx-4 my-3 px-3 rounded-xl shadow-sm">
      <Ionicons name="search" size={20} color="#999" className="mr-2" />
      <TextInput
        className="flex-1 py-3 text-sm text-gray-900"
        placeholder={placeholder}
        placeholderTextColor="#999"
        value={value}
        onChangeText={onChangeText}
        {...props}
      />
    </View>
  );
}
