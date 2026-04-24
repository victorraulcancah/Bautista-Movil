import { useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '@/context/auth-context';
import { API_BASE_URL } from '@/constants/api';

const BG      = '#4A90D9';
const CARD_BG = '#2563A8';

const MENU_ITEMS = [
  { id: 'factura',       label: 'Emitir\nFactura',    icon: 'receipt-outline'       as const, route: '/pagadores' },
  { id: 'comprobantes',  label: 'Compro-\nbantes',    icon: 'document-text-outline' as const, route: '/(tabs)/comprobantes' },
  { id: 'pagos',         label: 'Historial\nPagos',   icon: 'cash-outline'          as const, route: '/(tabs)/comprobantes' },
] as const;

function getLogoUrl(path?: string | null): string | null {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_BASE_URL.replace('/api', '')}/storage/${path}`;
}

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const logoUrl = getLogoUrl(user?.institucion?.insti_logo);
  const nombre  = user?.institucion?.insti_razon_social ?? 'Institución';

  return (
    <SafeAreaView style={s.root}>

      {/* Logout */}
      <Pressable style={s.logoutBtn} onPress={logout}>
        <Ionicons name="log-out-outline" size={22} color="rgba(255,255,255,0.8)" />
      </Pressable>

      {/* Header — logo + nombre + usuario */}
      <View style={s.header}>
        <View style={s.logoCircle}>
          {logoUrl
            ? <Image source={{ uri: logoUrl }} style={s.logoImg} resizeMode="contain" />
            : <Ionicons name="school-outline" size={40} color={BG} />}
        </View>
        <Text style={s.instName}>{nombre}</Text>
        <Text style={s.userName}>{user?.name ?? user?.username}</Text>
      </View>

      {/* Contenedor centrado para los botones */}
      <View style={s.centerContainer}>
        <View style={s.row}>
          {MENU_ITEMS.map((item) => (
            <Pressable
              key={item.id}
              style={({ pressed }) => [s.card, pressed && s.cardPressed]}
              onPress={() => router.push(item.route as any)}>
              <View style={s.iconCircle}>
                <Ionicons name={item.icon} size={56} color="#fff" />
              </View>
              <Text style={s.cardLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  logoutBtn: {
    alignSelf: 'flex-end',
    padding: 8,
    marginTop: 4,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  logoImg: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  instName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 4,
  },
  userName: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 20,
  },
  row: {
    flexDirection: 'row',
    gap: 20,
    paddingHorizontal: 8,
  },
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardPressed: {
    opacity: 0.7,
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    lineHeight: 18,
  },
});
