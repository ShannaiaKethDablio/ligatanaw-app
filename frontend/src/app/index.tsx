import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, useWindowDimensions, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Barlow_400Regular, Barlow_700Bold, useFonts } from '@expo-google-fonts/barlow';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed';
import { Background, Ball } from '../theme';
import { api, C, F, run, s } from '../lib';
import { Dashboard } from '../pages/Dashboard';
import { History } from '../pages/History';
import { Login } from '../pages/Login';
import { Results } from '../pages/Results';
import { Standings } from '../pages/Standings';
import { Teams } from '../pages/Teams';
import { Fixtures } from '../pages/Fixtures';
import type { User } from '../pages/shared';

const PAGES = { Dashboard, Standings, Schedule: Fixtures, Results, Teams, History };

export default function App() {
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [tab, setTab] = useState<keyof typeof PAGES>('Dashboard');

  const [open, setOpen] = useState(false);
  const slide = useRef(new Animated.Value(320)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const narrow = useWindowDimensions().width < 420;
  useFonts({ Barlow_400Regular, Barlow_700Bold, BarlowCondensed_700Bold });
  useEffect(() => { setHydrated(true); }, []);
  useEffect(() => { Animated.timing(slide, { toValue: open ? 0 : 320, duration: 250, useNativeDriver: false }).start(); }, [open, slide]);
  useEffect(() => { fade.setValue(0); Animated.timing(fade, { toValue: 1, duration: 350, useNativeDriver: false }).start(); }, [tab, fade]);
  useEffect(() => { api('me.php').then((r) => setUser(r.user)).catch(() => {}); }, []);

  // Render the app screen only after hydration so the server and first browser
  // render stay identical (the screen includes window-sized animated artwork).
  if (!hydrated) return null;
  if (!user) return <Login onLogin={(u) => { setTab('Dashboard'); setUser(u); }} />;

  const Page = PAGES[tab];
  const meta = {
    Dashboard: ['grid', 'Welcome back, ' + user.name + '. Here is where the league stands.'],
    Standings: ['award', 'Confirmed results only · 3 points per win.'],
    Schedule: ['calendar', 'Every round, date and venue.'],
    Results: ['clipboard', 'Submitted and confirmed match scores.'],
    Teams: ['users', 'Teams and their rosters.'],
    History: ['clock', 'Who changed what, and when.'],
  } as const;
  const column = { width: '100%' as const, maxWidth: 1300, alignSelf: 'center' as const };
  const row = (label: string, icon: any, onPress: () => void, red = false) => (
    <Pressable onPress={() => { setOpen(false); onPress(); }} style={[s.line, { paddingVertical: 12, gap: 14 }]}>
      <View style={{ width: 46, height: 46, borderRadius: 12, backgroundColor: red ? 'rgba(198,40,40,.2)' : 'rgba(238,108,43,.15)', alignItems: 'center', justifyContent: 'center' }}>
        <Feather name={icon} size={20} color={red ? '#c62828' : '#ee6c2b'} />
      </View>
      <Text style={{ flex: 1, fontFamily: F.bold, fontSize: 16, color: red ? '#ff8a80' : C.white }}>{label}</Text>
      <Feather name="chevron-right" size={20} color={C.muted} />
    </Pressable>
  );
  return (
    <SafeAreaView style={[s.screen, { overflow: 'hidden' }]}>
      <View style={[s.line, column, { padding: 14, backgroundColor: C.navy, borderBottomWidth: 1, borderColor: C.border }]}>
        <View style={{ width: 42, height: 42, borderRadius: 10, backgroundColor: C.panel, alignItems: 'center', justifyContent: 'center' }}><Ball size={28} /></View>
        <Text style={[s.title, { fontSize: 26, flex: 1 }]}>LigaTanaw</Text>
        {!narrow && <Text style={s.muted}>{user.role === 'admin' ? 'League Admin' : 'Team Manager'}</Text>}
        <Pressable onPress={() => setOpen(true)} style={{ padding: 4 }}><Feather name="menu" size={26} color={C.white} /></Pressable>
      </View>
      <View style={{ flex: 1 }}>
        <Background />
        <Animated.View style={{ flex: 1, opacity: fade }}>
          <ScrollView key={tab} contentContainerStyle={[s.body, column]} keyboardShouldPersistTaps="handled">
            <View style={[s.line, { backgroundColor: C.panel, borderWidth: 1, borderColor: C.border, borderRadius: 22, padding: 20, gap: 14 }]}>
              <View style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: 'rgba(238,108,43,.15)', alignItems: 'center', justifyContent: 'center' }}><Feather name={meta[tab][0]} size={26} color={C.orange} /></View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#ee6c2b', fontFamily: F.bold, fontSize: 12, letterSpacing: 2 }}>LIGATANAW</Text>
                <Text style={[s.title, { fontSize: 30 }]}>{tab}</Text>
                <Text style={s.muted}>{meta[tab][1]}</Text>
              </View>
            </View>
            <Page user={user} go={setTab} />
          </ScrollView>
        </Animated.View>
      </View>
      <View style={[column, { flexDirection: 'row', backgroundColor: C.navy, borderTopWidth: 1, borderColor: C.border }]}>
        {(['Dashboard', 'Standings', 'Schedule', 'Results', 'Teams'] as const).map((k) => (
          <Pressable key={k} onPress={() => setTab(k)} style={{ flex: 1, alignItems: 'center', paddingVertical: 10, gap: 3 }}>
            <Feather name={meta[k][0]} size={22} color={tab === k ? C.orange : C.muted} />
            <Text numberOfLines={1} style={{ fontSize: 11, fontFamily: tab === k ? F.bold : F.body, color: tab === k ? C.orange : C.muted }}>{k}</Text>
          </Pressable>
        ))}
      </View>
      {open && <Pressable onPress={() => setOpen(false)} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(11,31,58,.45)' }} />}
      <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: 320, backgroundColor: C.panel, padding: 20, paddingTop: 48, display: 'flex', transform: [{ translateX: slide }] }}>
        <View style={[s.line, { gap: 24, paddingBottom: 18, borderBottomWidth: 1, borderColor: C.border }]}>
          <Pressable onPress={() => setOpen(false)}><Feather name="arrow-left" size={24} color={C.white} /></Pressable>
          <Text style={s.title}>Menu</Text>
        </View>
        {row('History', 'rotate-ccw', () => setTab('History'))}
        <View style={{ flex: 1 }} />
        <View style={{ borderTopWidth: 1, borderColor: C.border, paddingTop: 8 }}>
          {row('Log out', 'log-out', () => run(async () => { await api('logout.php', 'POST', {}); setUser(null); }), true)}
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}
