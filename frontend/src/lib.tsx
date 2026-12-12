import { Feather } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

// Set EXPO_PUBLIC_API_URL in frontend/.env if your API is elsewhere.
const host = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';
const web = Platform.OS === 'web';
const API = process.env.EXPO_PUBLIC_API_URL ?? `http://${host}/ligatanaw-app/api`;
// Web keeps the page's hostname so the login cookie stays same-site.
const BASE = web && typeof window !== 'undefined' ? API.replace(/\/\/[^/]+/, `//${window.location.hostname}`) : API;

export async function api(path: string, method = 'GET', body?: object): Promise<any> {
  const res = await fetch(`${BASE}/${path}`, {
    method, credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error ?? `Request failed (${res.status})`);
  return data;
}

export function useLoad(path: string) {
  const [res, setRes] = useState<any>(null);
  const [error, setError] = useState('');
  const reload = useCallback(() => {
    api(path).then((r) => { setRes(r); setError(''); }).catch((e) => setError(e.message));
  }, [path]);
  useEffect(() => { const t = setTimeout(reload, 250); return () => clearTimeout(t); }, [reload]);
  return { res, rows: (res?.data ?? []) as any[], error, reload };
}

// React Native's Alert does nothing in a browser, so web uses the browser dialogs.
export const run = (fn: () => Promise<unknown>) =>
  fn().catch((e) => (web ? window.alert(e.message) : Alert.alert('Error', e.message)));
export const ask = (title: string, fn: () => Promise<unknown>) => {
  if (web) { if (window.confirm(title)) run(fn); return; }
  Alert.alert(title, undefined, [{ text: 'Cancel', style: 'cancel' }, { text: 'OK', onPress: () => run(fn) }]);
};

export function Btn({ title, onPress, danger, off }: { title: string; onPress: () => void; danger?: boolean; off?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={off} style={[s.btn, danger && s.danger, off && s.off]}>
      <Text style={s.btnText}>{title}</Text>
    </Pressable>
  );
}
export const Input = (p: React.ComponentProps<typeof TextInput>) => (
  <TextInput placeholderTextColor={C.muted} autoCapitalize="none" {...p} style={s.input} />
);
export const Card = ({ title, sub, children }: { title?: string; sub?: string; children?: React.ReactNode }) => (
  <View style={s.card}>
    {!!title && <Text style={s.title}>{title}</Text>}
    {!!sub && <Text style={s.muted}>{sub}</Text>}
    {children}
  </View>
);

// [key, label, options as [value, label][]]
export type Field = [string, string, [any, string][]?];
export function Form({ fields, init, onSave, onCancel }: { fields: Field[]; init: any; onSave: (v: any) => Promise<unknown>; onCancel: () => void }) {
  const [v, setV] = useState(init);
  return (
    <Card>
      {fields.map(([k, label, options]) => (
        <View key={k}>
          <Text style={s.muted}>{label}</Text>
          {options ? (
            <View style={s.row}>
              {options.map(([val, text]) => (
                <Pressable key={val} onPress={() => setV({ ...v, [k]: val })} style={[s.chip, String(v[k]) === String(val) && s.on]}>
                  <Text style={{ color: String(v[k]) === String(val) ? C.navy : C.white, fontFamily: F.body }}>{text}</Text>
                </Pressable>
              ))}
            </View>
          ) : <Input value={String(v[k] ?? '')} onChangeText={(t) => setV({ ...v, [k]: t })} />}
        </View>
      ))}
      <View style={s.row}><Btn title="Save" onPress={() => run(() => onSave(v))} /><Btn title="Cancel" onPress={onCancel} /></View>
    </Card>
  );
}

export const F = { body: 'Barlow_400Regular', bold: 'Barlow_700Bold', head: 'BarlowCondensed_700Bold' };
export const C = { navy: '#0b1f3a', panel: '#102a49', panelRaised: '#163655', orange: '#ee6c2b', gold: '#f2c14e', white: '#fff', muted: 'rgba(255,255,255,.68)', border: 'rgba(255,255,255,.16)' };
const PILL: Record<string, [string, string, any]> = { scheduled: ['#eef0f4', '#6a7587', 'clock'], pending: ['#fff3e0', '#9a5b00', 'clock'], completed: ['#e6f6ee', '#14683f', 'check'], confirmed: ['#e6f6ee', '#14683f', 'check'], cancelled: ['#fdecea', '#c62828', 'slash'] };
export const Badge = ({ text, size = 44 }: { text: string; size?: number }) => (
  <View style={{ width: size, height: size, borderRadius: size, backgroundColor: C.navy, borderWidth: 2, borderColor: C.gold, alignItems: 'center', justifyContent: 'center' }}>
    <Text numberOfLines={1} style={{ color: C.white, fontFamily: F.head, fontSize: size * 0.26 }}>{text}</Text>
  </View>
);
export function Match({ home, away, mid, score, meta, status, children }: { home: string; away: string; mid: string; score?: boolean; meta: string; status: string; children?: React.ReactNode }) {
  const [bg, fg, icon] = PILL[status] ?? PILL.scheduled;
  return (
    <View style={[s.card, { borderLeftWidth: 4, borderLeftColor: '#ee6c2b' }]}>
      <View style={s.line}>
        <Text style={[s.title, { flex: 1 }]}>{home}</Text>
        <Text style={score ? s.score : s.vs}>{mid}</Text>
        <Text style={[s.title, { flex: 1, textAlign: 'right' }]}>{away}</Text>
      </View>
      <View style={s.line}>
        <Text style={[s.muted, { flex: 1 }]}>{meta}</Text>
        <View style={[s.pill, { backgroundColor: bg }]}><Feather name={icon} size={12} color={fg} /><Text style={{ color: fg, fontSize: 12, fontFamily: F.bold }}>{status}</Text></View>
      </View>
      {children}
    </View>
  );
}

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.navy },
  body: { padding: 16, gap: 10 },
  bar: { backgroundColor: C.navy, padding: 12, flexDirection: 'row', gap: 12, alignItems: 'center' },
  barText: { color: '#fff', fontSize: 22, fontFamily: F.head },
  card: { backgroundColor: C.panel, borderRadius: 12, borderWidth: 1, borderColor: C.border, padding: 14, gap: 8 },
  title: { color: C.white, fontSize: 18, fontFamily: F.head },
  h2: { color: C.white, fontSize: 26, fontFamily: F.head, borderLeftWidth: 4, borderLeftColor: C.orange, paddingLeft: 10 },
  text: { color: C.white, fontFamily: F.body },
  muted: { color: C.muted, fontFamily: F.body },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  btn: { backgroundColor: C.orange, borderRadius: 8, paddingVertical: 9, paddingHorizontal: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontFamily: F.bold },
  danger: { backgroundColor: '#c62828' },
  off: { opacity: 0.4 },
  input: { borderWidth: 1, borderColor: C.border, backgroundColor: C.panel, color: C.white, borderRadius: 8, padding: 10, fontFamily: F.body },
  chip: { borderWidth: 1, borderColor: C.border, backgroundColor: C.panel, borderRadius: 16, paddingVertical: 6, paddingHorizontal: 12 },
  on: { backgroundColor: C.gold, borderColor: C.gold },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 99, paddingVertical: 3, paddingHorizontal: 10 },
  vs: { color: C.white, fontFamily: F.bold, borderTopWidth: 3, borderTopColor: C.gold, paddingHorizontal: 10, paddingTop: 2 },
  score: { backgroundColor: C.navy, color: C.gold, fontFamily: F.head, fontSize: 24, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 4, overflow: 'hidden' },
});
