import { Text, View } from 'react-native';
import { Badge, s, useLoad } from '../lib';
import { Err } from './shared';

export function Standings() {
  const list = useLoad('standings.php');
  return (
    <>
      <Text style={s.muted}>Confirmed results only · 3 points per win</Text>
      <Err e={list.error} />
      {list.rows.map((t, i) => (
        <View key={t.id} style={[s.card, s.line, i === 0 && { borderColor: '#ee6c2b', borderWidth: 2 }]}>
          <Text style={[s.title, { width: 28, height: 28, lineHeight: 28, textAlign: 'center', borderRadius: 14, overflow: 'hidden', backgroundColor: i < 3 ? '#ee6c2b' : '#163655', color: '#fff' }]}>{i + 1}</Text>
          <Badge text={t.short_name} />
          <View style={{ flex: 1 }}><Text style={s.title}>{t.name}</Text><Text style={s.muted}>{t.wins} W · {t.losses} L · Sets {t.sets_won}-{t.sets_lost}</Text></View>
          <Text style={[s.title, { fontSize: 26 }]}>{t.points}</Text>
        </View>
      ))}
    </>
  );
}
