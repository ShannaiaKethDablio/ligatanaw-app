import { useState } from 'react';
import { View } from 'react-native';
import { api, ask, Btn, Card, Field, Form, Input, run, s, useLoad, Match } from '../lib';
import { Err, Pager, User } from './shared';

export function Results({ user }: { user: User }) {
  const admin = user.role === 'admin';
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState<any>(null);
  const [open, setOpen] = useState<[any, string][]>([]);
  const list = useLoad(`results.php?q=${encodeURIComponent(q)}&status=${status}&page=${page}`);
  const scores: [number, string][] = [0, 1, 2, 3].map((n) => [n, String(n)]);
  const fields: Field[] = [['home_score', 'Home sets won', scores], ['away_score', 'Away sets won', scores]];
  if (form && !form.id) fields.unshift(['fixture_id', 'Fixture', open]);
  if (admin) fields.push(['status', 'Status', [['confirmed', 'Confirmed'], ['pending', 'Pending']]]);
  const openNew = () => run(async () => {
    const r = await api(`fixtures.php?no_result=1&per_page=50${admin ? '' : `&team_id=${user.team_id}`}`);
    if (!r.data.length) throw new Error('No fixtures are waiting for a result.');
    setOpen(r.data.map((f: any) => [f.id, `Rd ${f.round}: ${f.home_name} vs ${f.away_name}`]));
    setForm({ fixture_id: r.data[0].id, home_score: 3, away_score: 0, status: 'confirmed' });
  });
  const act = async (id: number, method: string, body?: object) => { await api(`results.php?id=${id}`, method, body); list.reload(); };
  return (
    <>
      <Input placeholder="Search team" value={q} onChangeText={(t) => { setQ(t); setPage(1); }} />
      <View style={s.row}>{[['', 'All'], ['pending', 'Pending'], ['confirmed', 'Confirmed']].map(([v, l]) => <Btn key={v} title={l} off={status === v} onPress={() => { setStatus(v); setPage(1); }} />)}</View>
      <Btn title={admin ? 'Add result' : 'Submit result'} onPress={openNew} />
      {form && <Form key={form.id ?? 'new'} fields={fields} init={form} onCancel={() => setForm(null)}
        onSave={async (v) => { await api(v.id ? `results.php?id=${v.id}` : 'results.php', v.id ? 'PUT' : 'POST', v); setForm(null); list.reload(); }} />}
      <Err e={list.error} />
      {list.rows.map((r) => {
        const mine = [r.home_team_id, r.away_team_id].map(Number).includes(Number(user.team_id));
        return (
          <Match key={r.id} home={r.home_name} away={r.away_name} score mid={`${r.home_score}:${r.away_score}`} meta={`Round ${r.round} · ${r.match_date}`} status={r.status}>
            <View style={s.row}>
              {admin && r.status === 'pending' && <Btn title="Confirm" onPress={() => run(() => act(r.id, 'PUT', { status: 'confirmed' }))} />}
              {(admin || (r.status === 'pending' && mine)) && <Btn title="Edit" onPress={() => setForm(r)} />}
              {admin && <Btn danger title="Delete" onPress={() => ask('Archive this result?', () => act(r.id, 'DELETE'))} />}
            </View>
          </Match>
        );
      })}
      <Pager res={list.res} page={page} set={setPage} />
    </>
  );
}
