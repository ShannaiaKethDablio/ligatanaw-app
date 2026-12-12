import { Feather } from '@expo/vector-icons';
import { Text, useWindowDimensions, View } from 'react-native';
import { Badge, C, F, s, useLoad } from '../lib';
import { Err, User } from './shared';

export function Dashboard({ user, go }: { user: User; go: (t: any) => void }) {
  const wide = useWindowDimensions().width >= 800;
  const teams = useLoad('standings.php');
  const next = useLoad('fixtures.php?status=scheduled&per_page=50');
  const done = useLoad('results.php?status=confirmed&per_page=5');
  const pending = useLoad('results.php?status=pending&per_page=1');
  const played = done.res?.total ?? 0;
  const left = next.res?.total ?? 0;
  const waiting = pending.res?.total ?? 0;
  const today = new Date().toLocaleDateString('en-CA');
  const sorted = [...next.rows].sort((a, b) => a.match_date.localeCompare(b.match_date));
  const future = sorted.filter((f) => f.match_date >= today);

  const stats = [
    ['Teams', teams.rows.length, 'users', '#fdf0e8', '#ee6c2b'],
    ['Matches played', played, 'check-square', '#e6f6ee', '#14683f'],
    ['Matches to play', left, 'calendar', '#e8f0fc', '#1d4f91'],
    ['Results to confirm', waiting, 'clock', '#fff3e0', '#9a5b00'],
  ] as const;

  return (
    <>
      <Err e={teams.error || next.error || done.error} />
      <View style={[s.row, { gap: 10 }]}>
        {stats.map(([label, n, icon, bg, fg]) => (
          <View key={label} style={[s.card, { flexBasis: wide ? '23%' : '46%', flexGrow: 1, borderRadius: 20, padding: 18, minHeight: 170 }]}>
            <View style={s.line}>
              <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><Feather name={icon} size={20} color={fg} /></View>
              <Text style={[s.muted, { flex: 1 }]}>{label}</Text>
            </View>
            <Text style={[s.title, { fontSize: 40 }]}>{n}</Text>
          </View>
        ))}
      </View>
      <View style={[s.card, { backgroundColor: C.panelRaised, borderColor: 'rgba(242,193,78,.4)', borderRadius: 20, padding: 18 }]}>
        <View style={s.line}><Feather name="alert-triangle" size={22} color="#9a5b00" /><Text style={[s.title, { fontSize: 24 }]}>Next matches</Text></View>
        {waiting > 0 && <Text style={s.text}>{waiting} result(s) waiting for confirmation.</Text>}
        {(future.length ? future : sorted).slice(0, 4).map((f) => (
          <View key={f.id} style={{ borderTopWidth: 1, borderColor: '#f2d98a', paddingTop: 10 }}>
            <Text style={s.text}><Text style={{ fontFamily: F.bold }}>{f.home_name}</Text> vs <Text style={{ fontFamily: F.bold }}>{f.away_name}</Text></Text>
            <Text style={s.muted}>Round {f.round} · {f.match_date} · {f.venue}</Text>
          </View>
        ))}
      </View>
      <View style={[s.card, { borderRadius: 20, padding: 18 }]}>
        <Text style={[s.title, { fontSize: 24 }]}>League leaders</Text>
        {teams.rows.slice(0, 3).map((t, i) => (
          <View key={t.id} style={s.line}><Badge text={t.short_name} /><Text style={[s.text, { flex: 1 }]}>{i + 1}. {t.name}</Text><Text style={s.title}>{t.points} pts</Text></View>
        ))}
        <Text style={[s.title, { fontSize: 24 }]}>Latest results</Text>
        {done.rows.map((r) => <Text key={r.id} style={s.text}>{r.home_name} {r.home_score}–{r.away_score} {r.away_name}</Text>)}
      </View>
    </>
  );
}
