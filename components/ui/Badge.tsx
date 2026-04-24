import { Text, View } from 'react-native';

type Variant = 'borrador' | 'generado' | 'enviado' | 'aceptado' | 'rechazado' | 'anulado';

const STYLES: Record<Variant, { bg: string; text: string; label: string }> = {
  borrador:  { bg: 'bg-gray-100',   text: 'text-gray-600',   label: 'Borrador' },
  generado:  { bg: 'bg-blue-100',   text: 'text-blue-700',   label: 'Generado' },
  enviado:   { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Enviado' },
  aceptado:  { bg: 'bg-green-100',  text: 'text-green-700',  label: 'Aceptado' },
  rechazado: { bg: 'bg-red-100',    text: 'text-red-700',    label: 'Rechazado' },
  anulado:   { bg: 'bg-orange-100', text: 'text-orange-700', label: 'Anulado' },
};

interface Props {
  estado: string;
}

export function Badge({ estado }: Props) {
  const cfg = STYLES[estado as Variant] ?? { bg: 'bg-gray-100', text: 'text-gray-600', label: estado };

  return (
    <View className={`rounded-full px-2 py-0.5 ${cfg.bg}`}>
      <Text className={`text-[11px] font-semibold ${cfg.text}`}>{cfg.label}</Text>
    </View>
  );
}
