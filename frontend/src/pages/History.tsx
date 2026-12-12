import { useState } from 'react';
import { View } from 'react-native';
import { api, ask, Btn, Card, Input, s, useLoad } from '../lib';
import { Err, User } from './shared';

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
