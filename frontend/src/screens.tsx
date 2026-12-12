import { useState } from 'react';
import { Text, View } from 'react-native';
import { api, ask, Btn, Card, Field, Form, Input, run, s, useLoad } from './lib';

export type User = { name: string; role: string; team_id: number | null };
const Err = ({ e }: { e: string }) => (e ? <Text style={{ color: '#c62828' }}>{e}</Text> : null);

function Pager({ res, page, set }: { res: any; page: number; set: (p: number) => void }) {
  if (!res || res.total <= res.per_page) return null;
  return (
    <View style={s.row}>
      <Btn title="Prev" off={page <= 1} onPress={() => set(page - 1)} />
      <Btn title="Next" off={page * res.per_page >= res.total} onPress={() => set(page + 1)} />
    </View>
  );
}

export function Dashboard({ user }: { user: User }) {
  const teams = useLoad('standings.php');
  const next = useLoad('fixtures.php?status=scheduled&per_page=50');
  const done = useLoad('results.php?status=confirmed&per_page=5');
  const pending = useLoad('results.php?status=pending&per_page=1');
  const today = new Date().toLocaleDateString('en-CA');
  const sorted = [...next.rows].sort((a, b) => a.match_date.localeCompare(b.match_date));
  const future = sorted.filter((f) => f.match_date >= today);
  return (
    <>
      <Text style={s.title}>Welcome, {user.name.split(' ')[0]}</Text>
      <Err e={teams.error || next.error || done.error} />
      <Card title={`${teams.rows.length} teams · ${done.res?.total ?? 0} played`}
        sub={`${next.res?.total ?? 0} to play · ${pending.res?.total ?? 0} pending results`} />
      <Card title="League leaders">
        {teams.rows.slice(0, 3).map((t, i) => <Text key={t.id}>{i + 1}. {t.name} ({t.points} pts)</Text>)}
      </Card>
      <Card title="Next matches">
        {(future.length ? future : sorted).slice(0, 4).map((f) => <Text key={f.id}>{f.match_date}: {f.home_name} vs {f.away_name}, {f.venue}</Text>)}
      </Card>
      <Card title="Latest results">
        {done.rows.map((r) => <Text key={r.id}>{r.home_name} {r.home_score}–{r.away_score} {r.away_name}</Text>)}
      </Card>
    </>
  );
}

export function Standings() {
  const list = useLoad('standings.php');
  return (
    <>
      <Text style={s.muted}>Confirmed results only · 3 points per win</Text>
      <Err e={list.error} />
      {list.rows.map((t, i) => (
        <Card key={t.id} title={`${t.rank ?? i + 1}. ${t.name} · ${t.points} pts`} sub={`${t.wins}W ${t.losses}L · Sets ${t.sets_won}-${t.sets_lost}`} />
      ))}
    </>
  );
}

function Roster({ team, edit, close }: { team: any; edit: boolean; close: () => void }) {
  const list = useLoad(`players.php?team_id=${team.id}`);
  const [adding, setAdding] = useState(false);
  return (
    <Card title={`${team.name} roster`}>
      <Err e={list.error} />
      {list.rows.map((p) => (
        <View key={p.id} style={s.row}>
          <Text>#{p.jersey_no} {p.full_name} {p.position}</Text>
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
        onSave={async (v) => { await api(v.id ? `teams.php?id=${v.id}` : 'teams.php', v.id ? 'PUT' : 'POST', v); setForm(null); list.reload(); }} />}
      {roster && <Roster key={roster.id} team={roster} edit={can(roster)} close={() => setRoster(null)} />}
      {list.rows.map((t) => (
        <Card key={t.id} title={`${t.short_name} · ${t.name}`} sub={`Division ${t.division}`}>
          <View style={s.row}>
            <Btn title="Roster" onPress={() => setRoster(t)} />
            {can(t) && <Btn title="Edit" onPress={() => setForm(t)} />}
            {admin && <Btn danger title="Delete" onPress={() => ask(`Archive ${t.name}?`, async () => { await api(`teams.php?id=${t.id}`, 'DELETE'); list.reload(); })} />}
          </View>
        </Card>
      ))}
      <Pager res={list.res} page={page} set={setPage} />
    </>
  );
}

export function Schedule({ user }: { user: User }) {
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
        <Card key={f.id} title={`${f.home_name} ${f.result_status === 'confirmed' ? `${f.home_score}-${f.away_score}` : 'vs'} ${f.away_name}`} sub={`Round ${f.round} · ${f.match_date} · ${f.venue} · ${f.status}`}>
          {admin && <View style={s.row}><Btn title="Edit" onPress={() => setForm(f)} /><Btn danger title="Delete" onPress={() => ask('Archive this fixture?', async () => { await api(`fixtures.php?id=${f.id}`, 'DELETE'); list.reload(); })} /></View>}
        </Card>
      ))}
      <Pager res={list.res} page={page} set={setPage} />
    </>
  );
}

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
          <Card key={r.id} title={`${r.home_name} ${r.home_score} : ${r.away_score} ${r.away_name}`} sub={`Round ${r.round} · ${r.match_date} · ${r.status}`}>
            <View style={s.row}>
              {admin && r.status === 'pending' && <Btn title="Confirm" onPress={() => run(() => act(r.id, 'PUT', { status: 'confirmed' }))} />}
              {(admin || (r.status === 'pending' && mine)) && <Btn title="Edit" onPress={() => setForm(r)} />}
              {admin && <Btn danger title="Delete" onPress={() => ask('Archive this result?', () => act(r.id, 'DELETE'))} />}
            </View>
          </Card>
        );
      })}
      <Pager res={list.res} page={page} set={setPage} />
    </>
  );
}

export function History({ user }: { user: User }) {
  const list = useLoad('history.php');
  const [date, setDate] = useState('');
  const act = (id: number, action: string, title: string) => ask(title, async () => { await api('history.php', 'POST', { id, action }); list.reload(); });
  return (
    <>
      <Input placeholder="Filter by date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
      <Err e={list.error} />
      {list.rows.filter((r) => String(r.created_at).startsWith(date)).map((r) => {
        const x = r.snapshot ?? {};
        const done = r.restored_at ? 'Restored' : r.permanently_deleted_at ? 'Permanently deleted' : '';
        return (
          <Card key={r.id} title={`${r.action} · ${x.name ?? x.full_name ?? `${r.entity_type} #${r.entity_id}`}`} sub={`${r.actor_name} (${r.actor_role}) · ${r.page_name} · ${r.created_at} ${done}`}>
            {user.role === 'admin' && r.action === 'Archive/Delete' && !done && (
              <View style={s.row}>
                <Btn title="Restore" onPress={() => act(r.id, 'restore', 'Restore this item?')} />
                <Btn danger title="Delete permanently" onPress={() => act(r.id, 'permanent', 'Permanently delete? This cannot be undone.')} />
              </View>
            )}
          </Card>
        );
      })}
    </>
  );
}
