import { useState } from 'react';
import { Text, View } from 'react-native';
import { api, ask, Btn, Card, Field, Form, Input, s, useLoad, Badge } from '../lib';
import { Err, Pager, User } from './shared';

function Roster({ team, edit, close }: { team: any; edit: boolean; close: () => void }) {
  const list = useLoad(`players.php?team_id=${team.id}`);
  const [adding, setAdding] = useState(false);
  return (
    <Card title={`${team.name} roster`}>
      <Err e={list.error} />
      {list.rows.map((p) => (
        <View key={p.id} style={s.row}>
          <Text style={s.text}>#{p.jersey_no} {p.full_name} {p.position}</Text>
          {edit && <Btn danger title="Remove" onPress={() => ask(`Remove ${p.full_name}?`, async () => { await api(`players.php?id=${p.id}`, 'DELETE'); list.reload(); })} />}
        </View>
      ))}
      {adding && <Form fields={[['full_name', 'Full name'], ['jersey_no', 'Jersey #'], ['position', 'Position']]} init={{}} onCancel={() => setAdding(false)}
        onSave={async (v) => { await api('players.php', 'POST', { ...v, team_id: team.id }); setAdding(false); list.reload(); }} />}
      <View style={s.row}>{edit && <Btn title="Add player" onPress={() => setAdding(true)} />}<Btn title="Close" onPress={close} /></View>
    </Card>
  );
}

export function Teams({ user }: { user: User }) {
  const admin = user.role === 'admin';
  const [q, setQ] = useState('');
  const [division, setDivision] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState<any>(null);
  const [roster, setRoster] = useState<any>(null);
  const list = useLoad(`teams.php?q=${encodeURIComponent(q)}&division=${encodeURIComponent(division)}&page=${page}`);
  const can = (t: any) => admin || Number(user.team_id) === Number(t.id);
  const fields: Field[] = [['name', 'Team name'], ['short_name', 'Short name']];
  if (admin) fields.push(['division', 'Division']);
  return (
    <>
      <Input placeholder="Search teams" value={q} onChangeText={(t) => { setQ(t); setPage(1); }} />
      <Input placeholder="Division" value={division} onChangeText={(t) => { setDivision(t); setPage(1); }} />
      {admin && <Btn title="Add team" onPress={() => setForm({ division: 'A' })} />}
      <Err e={list.error} />
      {form && <Form key={form.id ?? 'new'} fields={fields} init={form} onCancel={() => setForm(null)}
        onSave={async (v) => {
          if (v.id) {
            await api(`teams.php?id=${v.id}`, 'PUT', v);
            setForm(null);
          } else {
            const created = await api('teams.php', 'POST', v);
            setForm({ ...v, id: created.id });
          }
          list.reload();
        }} />}
      {roster && <Roster key={roster.id} team={roster} edit={can(roster)} close={() => setRoster(null)} />}
      {list.rows.map((t) => (
        <View key={t.id} style={[s.card, { borderTopWidth: 4, borderTopColor: '#ee6c2b', alignItems: 'center' }]}>
          <Badge text={t.short_name} size={64} />
          <Text style={s.title}>{t.name}</Text>
          <Text style={s.muted}>Division {t.division}</Text>
          <View style={s.row}>
            <Btn title="Roster" onPress={() => setRoster(t)} />
            {can(t) && <Btn title="Edit" onPress={() => setForm(t)} />}
            {admin && <Btn danger title="Delete" onPress={() => ask(`Archive ${t.name}?`, async () => { await api(`teams.php?id=${t.id}`, 'DELETE'); list.reload(); })} />}
          </View>
        </View>
      ))}
      <Pager res={list.res} page={page} set={setPage} />
    </>
  );
}
