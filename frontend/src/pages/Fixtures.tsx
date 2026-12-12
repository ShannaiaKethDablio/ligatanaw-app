import { useState } from 'react';
import { View } from 'react-native';
import { api, ask, Btn, Card, Form, Input, s, useLoad, Match } from '../lib';
import { Err, Pager, User } from './shared';

export function Fixtures({ user }: { user: User }) {
  const admin = user.role === 'admin';
  const [q, setQ] = useState('');
  const [round, setRound] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState<any>(null);
  const [gen, setGen] = useState(false);
  const list = useLoad(`fixtures.php?q=${encodeURIComponent(q)}&round=${round}&status=${status}&page=${page}`);
  const teams = useLoad('teams.php?all=1').rows.map((t): [any, string] => [t.id, t.short_name]);
  const statuses: [string, string][] = [['scheduled', 'Scheduled'], ['completed', 'Completed'], ['cancelled', 'Cancelled']];
  const generate = async (v: any) => {
    const post = async () => {
      const r = await api('generate.php', 'POST', { ...v, days_between_rounds: Number(v.days), venues: v.venues.split(',').map((x: string) => x.trim()).filter(Boolean), replace: v.replace === 'yes' });
      setGen(false); list.reload();
      return r;
    };
    if (v.replace === 'yes') ask('Delete ALL fixtures and results, then regenerate?', post);
    else await post();
  };
  return (
    <>
      <Input placeholder="Search team or venue" value={q} onChangeText={(t) => { setQ(t); setPage(1); }} />
      <Input placeholder="Round" keyboardType="number-pad" value={round} onChangeText={(t) => { setRound(t); setPage(1); }} />
      <View style={s.row}>{[['', 'All'], ...statuses].map(([v, l]) => <Btn key={v} title={l} off={status === v} onPress={() => { setStatus(v); setPage(1); }} />)}</View>
      {admin && <View style={s.row}><Btn title="Generate" onPress={() => setGen(true)} /><Btn title="Add fixture" onPress={() => setForm({ round: 1, status: 'scheduled' })} /></View>}
      {gen && <Form init={{ days: 7, venues: 'Main Court', replace: 'no' }} onCancel={() => setGen(false)} onSave={generate}
        fields={[['start_date', 'First round date (YYYY-MM-DD)'], ['days', 'Days between rounds'], ['venues', 'Venues (comma separated)'], ['replace', 'Replace existing schedule', [['no', 'No'], ['yes', 'Yes']]]]} />}
      {form && <Form key={form.id ?? 'new'} init={form} onCancel={() => setForm(null)}
        fields={[['round', 'Round'], ['match_date', 'Date (YYYY-MM-DD)'], ['venue', 'Venue'], ['home_team_id', 'Home', teams], ['away_team_id', 'Away', teams], ['status', 'Status', statuses]]}
        onSave={async (v) => { await api(v.id ? `fixtures.php?id=${v.id}` : 'fixtures.php', v.id ? 'PUT' : 'POST', v); setForm(null); list.reload(); }} />}
      <Err e={list.error} />
      {list.rows.map((f) => (
        <Match key={f.id} home={f.home_name} away={f.away_name} score={f.result_status === 'confirmed'} mid={f.result_status === 'confirmed' ? `${f.home_score}:${f.away_score}` : 'vs'} meta={`Round ${f.round} · ${f.match_date} · ${f.venue}`} status={f.status}>
          {admin && <View style={s.row}><Btn title="Edit" onPress={() => setForm(f)} /><Btn danger title="Delete" onPress={() => ask('Archive this fixture?', async () => { await api(`fixtures.php?id=${f.id}`, 'DELETE'); list.reload(); })} /></View>}
        </Match>
      ))}
      <Pager res={list.res} page={page} set={setPage} />
    </>
  );
}
