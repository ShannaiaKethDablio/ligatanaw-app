import { Text, View } from 'react-native';
import { Btn, s } from '../lib';

export type User = { name: string; email?: string; role: string; team_id: number | null };
export const Err = ({ e }: { e: string }) => (e ? <Text style={{ color: '#c62828' }}>{e}</Text> : null);

export function Pager({ res, page, set }: { res: any; page: number; set: (p: number) => void }) {
  if (!res || res.total <= res.per_page) return null;
  return (
    <View style={s.row}>
      <Btn title="Prev" off={page <= 1} onPress={() => set(page - 1)} />
      <Btn title="Next" off={page * res.per_page >= res.total} onPress={() => set(page + 1)} />
    </View>
  );
}
