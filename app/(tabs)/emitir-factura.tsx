import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AppScreen } from '@/components/ui/AppScreen';
import { AppButton } from '@/components/ui/AppButton';
import { TabSwitcher } from '@/components/ui/TabSwitcher';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { FormField } from '@/components/ui/FormField';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { EmptyState } from '@/components/ui/EmptyState';
import { pagoService, type Pago } from '@/services/pago.service';
import apiClient from '@/lib/api-client';

export default function EmitirFacturaScreen() {
  const { contactoId, estuId, nombre, numDoc } = useLocalSearchParams<{
    contactoId: string; estuId: string; nombre: string; numDoc: string;
  }>();

  const [pagos, setPagos]         = useState<Pago[]>([]);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab]             = useState('mensual');
  const [selected, setSelected]   = useState<Set<number>>(new Set());
  const [showSheet, setShowSheet] = useState(false);

  const cargar = useCallback(async () => {
    try {
      await pagoService.sincronizar(Number(estuId));
      const res = await pagoService.porContacto(Number(contactoId));
      setPagos(res);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [contactoId, estuId]);

  useEffect(() => { cargar(); }, [cargar]);

  const mensualidades = useMemo(() => pagos.filter(p => p.periodicidad === 'mensual'), [pagos]);
  const pagosUnicos   = useMemo(() => pagos.filter(p => p.periodicidad !== 'mensual'), [pagos]);
  const lista         = tab === 'mensual' ? mensualidades : pagosUnicos;

  const tabs = [
    { key: 'mensual', label: 'Mensualidades', count: mensualidades.length },
    { key: 'unico',   label: 'Pago Único',    count: pagosUnicos.length },
  ];

  const toggle = (id: number, estatus: number) => {
    if (estatus === 1) return;
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const selectedPagos = pagos.filter(p => selected.has(p.pag_id));
  const total = selectedPagos.reduce((sum, p) => sum + Number(p.pag_monto), 0);

  return (
    <AppScreen title="Pagos del Alumno" onBack loading={loading}>
      {/* Info pagador */}
      <View className="flex-row items-center gap-3 bg-white px-4 py-3 border-b border-gray-100">
        <View className="w-11 h-11 rounded-full bg-blue-100 items-center justify-center">
          <Text className="text-base font-bold text-primary-700">{(nombre ?? '?').charAt(0)}</Text>
        </View>
        <View>
          <Text className="text-sm font-bold text-gray-800">{nombre}</Text>
          <Text className="text-xs text-gray-400">DNI: {numDoc}</Text>
        </View>
      </View>

      {/* Tabs */}
      <TabSwitcher tabs={tabs} active={tab} onChange={setTab} />

      {/* Lista */}
      <FlatList
        data={lista}
        keyExtractor={p => p.pag_id.toString()}
        contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 8, gap: 8 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); cargar(); }} colors={['#2563EB']} />}
        ListEmptyComponent={
          <EmptyState icon="receipt-outline" title="Sin pagos" description="No hay pagos en esta categoría." />
        }
        renderItem={({ item, index }) => (
          <PagoRow item={item} index={index} checked={selected.has(item.pag_id)} onToggle={toggle} />
        )}
      />

      {/* Footer selección */}
      {selected.size > 0 && (
        <View className="flex-row items-center justify-between bg-white px-4 py-3 border-t border-gray-200">
          <View>
            <Text className="text-xs text-gray-500">{selected.size} pago(s) seleccionado(s)</Text>
            <Text className="text-base font-bold text-primary-700">S/ {total.toFixed(2)}</Text>
          </View>
          <AppButton label="Emitir" onPress={() => setShowSheet(true)} icon="receipt-outline" />
        </View>
      )}

      {/* Bottom Sheet emisión */}
      <EmisionSheet
        visible={showSheet}
        onClose={() => setShowSheet(false)}
        contactoId={Number(contactoId)}
        estuId={Number(estuId)}
        clienteNombre={nombre ?? ''}
        clienteNumDoc={numDoc ?? ''}
        pagIds={[...selected]}
        total={total}
        onSuccess={() => { setShowSheet(false); setSelected(new Set()); cargar(); }}
      />
    </AppScreen>
  );
}

// ── PagoRow ──────────────────────────────────────────────────────────────────

function PagoRow({ item, index, checked, onToggle }: {
  item: Pago; index: number; checked: boolean; onToggle: (id: number, estatus: number) => void;
}) {
  const isPagado = item.estatus === 1;

  return (
    <Pressable
      onPress={() => onToggle(item.pag_id, item.estatus)}
      className={`flex-row items-center bg-white rounded-xl px-3 py-3 gap-2 border ${
        checked ? 'border-primary-400 bg-blue-50' : 'border-gray-100'
      } ${isPagado ? 'opacity-50' : ''}`}>

      {/* Checkbox */}
      <View className={`w-5 h-5 rounded-md border-2 items-center justify-center ${
        checked ? 'bg-primary-600 border-primary-600' : isPagado ? 'bg-gray-100 border-gray-200' : 'border-gray-300'
      }`}>
        {checked && <Ionicons name="checkmark" size={12} color="#fff" />}
      </View>

      <Text className="text-xs text-gray-400 w-5 text-center">{index + 1}</Text>

      <View className="flex-1">
        <Text className="text-xs font-semibold text-gray-700" numberOfLines={1}>
          {item.concepto_nombre ?? 'Servicio'}
        </Text>
        {item.pag_mes && (
          <Text className="text-[11px] text-gray-400">{item.pag_mes} {item.pag_anual}</Text>
        )}
      </View>

      <Text className={`text-sm font-bold ${isPagado ? 'text-gray-400' : 'text-primary-700'}`}>
        S/ {Number(item.pag_monto).toFixed(2)}
      </Text>

      <View className={`rounded-lg px-2 py-0.5 ${isPagado ? 'bg-green-100' : 'bg-amber-100'}`}>
        <Text className={`text-[10px] font-bold ${isPagado ? 'text-green-700' : 'text-amber-700'}`}>
          {isPagado ? 'PAGADO' : 'PENDIENTE'}
        </Text>
      </View>
    </Pressable>
  );
}

// ── EmisionSheet ─────────────────────────────────────────────────────────────

interface SheetProps {
  visible: boolean; onClose: () => void; onSuccess: () => void;
  contactoId: number; estuId: number;
  clienteNombre: string; clienteNumDoc: string;
  pagIds: number[]; total: number;
}

function EmisionSheet({ visible, onClose, onSuccess, contactoId, estuId, clienteNombre, clienteNumDoc, pagIds, total }: SheetProps) {
  const [tipo, setTipo]     = useState<'boleta' | 'factura'>('boleta');
  const [numDoc, setNumDoc] = useState(clienteNumDoc);
  const [nombre, setNombre] = useState(clienteNombre);
  const [direccion, setDir] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [result, setResult]   = useState<any>(null);

  const tipoDoc   = tipo === 'factura' ? '06' : '01';
  const maxDigits = tipo === 'factura' ? 11 : 8;

  const handleTipo = (t: string) => {
    setTipo(t as 'boleta' | 'factura');
    setNumDoc('');
    setError('');
  };

  const emitir = async () => {
    if (!nombre.trim()) { setError('El nombre es requerido.'); return; }
    if (numDoc.length !== maxDigits) {
      setError(tipo === 'factura' ? 'El RUC debe tener 11 dígitos.' : 'El DNI debe tener 8 dígitos.');
      return;
    }
    setLoading(true); setError('');
    try {
      const { data } = await apiClient.post('/comprobantes', {
        tipo_documento: tipo, forma_pago: 'contado',
        cliente_tipo_doc: tipoDoc, cliente_num_doc: numDoc,
        cliente_nombre: nombre, cliente_direccion: direccion || null,
        contacto_id: contactoId, estu_id: estuId, pag_ids: pagIds,
      });
      setResult(data.comprobante);
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'Error al emitir el comprobante.');
    } finally {
      setLoading(false);
    }
  };

  const enviarSunat = async () => {
    if (!result) return;
    setLoading(true); setError('');
    try {
      const { data } = await apiClient.post(`/comprobantes/${result.id}/enviar`);
      setResult(data.comprobante);
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'Error al enviar a SUNAT.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      {!result ? (
        <View className="gap-4">
          <View>
            <Text className="text-base font-bold text-gray-900">Emitir Comprobante</Text>
            <Text className="text-sm text-gray-400">
              Total: <Text className="font-bold text-primary-600">S/ {total.toFixed(2)}</Text>
            </Text>
          </View>

          <SegmentedControl
            label="Tipo"
            options={[{ value: 'boleta', label: 'Boleta' }, { value: 'factura', label: 'Factura' }]}
            value={tipo}
            onChange={handleTipo}
          />

          <FormField
            label={tipo === 'factura' ? 'RUC (11 dígitos)' : 'DNI (8 dígitos)'}
            value={numDoc}
            onChangeText={setNumDoc}
            keyboardType="numeric"
            maxLength={maxDigits}
          />
          <FormField label="Nombre / Razón social" value={nombre} onChangeText={setNombre} />
          <FormField label="Dirección (opcional)" value={direccion} onChangeText={setDir} />

          {error ? (
            <View className="bg-red-50 border border-red-100 rounded-xl p-3">
              <Text className="text-xs text-red-600">{error}</Text>
            </View>
          ) : null}

          <View className="flex-row gap-3 pt-1">
            <View className="flex-1"><AppButton label="Cancelar" onPress={onClose} variant="outline" /></View>
            <View className="flex-1"><AppButton label="Emitir" onPress={emitir} loading={loading} icon="receipt-outline" /></View>
          </View>
        </View>
      ) : (
        <View className="gap-4">
          <View className="items-center py-4 gap-2">
            <Ionicons
              name={result.estado === 'aceptado' ? 'checkmark-circle' : 'document-text'}
              size={48}
              color={result.estado === 'aceptado' ? '#16A34A' : '#2563EB'}
            />
            <Text className="text-base font-bold text-gray-900">
              {result.tipo_documento === 'boleta' ? 'Boleta' : 'Factura'} {result.serie}-{String(result.numero).padStart(8, '0')}
            </Text>
            <Text className="text-sm text-gray-500">S/ {Number(result.total).toFixed(2)}</Text>
            <View className={`rounded-full px-4 py-1 ${result.estado === 'aceptado' ? 'bg-green-100' : 'bg-blue-100'}`}>
              <Text className={`text-xs font-bold ${result.estado === 'aceptado' ? 'text-green-700' : 'text-blue-700'}`}>
                {result.estado.toUpperCase()}
              </Text>
            </View>
          </View>

          {error ? (
            <View className="bg-red-50 border border-red-100 rounded-xl p-3">
              <Text className="text-xs text-red-600">{error}</Text>
            </View>
          ) : null}

          <View className="flex-row gap-3">
            <View className="flex-1"><AppButton label="Cerrar" onPress={onSuccess} variant="outline" /></View>
            {result.estado === 'generado' && (
              <View className="flex-1">
                <AppButton label="Enviar SUNAT" onPress={enviarSunat} loading={loading} icon="send" variant="success" />
              </View>
            )}
          </View>
        </View>
      )}
    </BottomSheet>
  );
}
