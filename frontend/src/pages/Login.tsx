import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api, F, run, s } from '../lib';
import { Background, Ball, useLoop } from '../theme';
import type { User } from './shared';

const white = (a: number) => `rgba(255,255,255,${a})`;
function Field({ icon, label, right, ...p }: any) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={[s.line, { backgroundColor: white(focus ? 0.14 : 0.08), borderWidth: 1, borderColor: focus ? '#ee6c2b' : white(0.2), borderRadius: 12, paddingHorizontal: 14 }]}>
      <Feather name={icon} size={20} color={focus ? '#ee6c2b' : white(0.6)} />
      <View style={{ flex: 1, paddingVertical: 6 }}>
        <Text style={{ color: focus ? '#f2c14e' : white(0.6), fontSize: 11, fontFamily: F.body }}>{label}</Text>
        <TextInput {...p} autoCapitalize="none" autoCorrect={false} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} style={{ color: '#fff', fontSize: 16, padding: 0, fontFamily: F.body }} />
      </View>
      {right}
    </View>
  );
}

export function Login({ onLogin }: { onLogin: (u: User) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const hover = useLoop(3000);
  const submit = () => run(async () => {
    setBusy(true);
    try { onLogin(await api('login.php', 'POST', { email: email.trim(), password })); } finally { setBusy(false); }
  });
  const center = { color: '#fff', textAlign: 'center' as const, fontFamily: F.body };
  return (
    <View style={s.screen}>
      <Background />
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20 }} keyboardShouldPersistTaps="handled">
            <View style={{ width: '100%', maxWidth: 390, alignSelf: 'center', backgroundColor: 'rgba(11,31,58,.7)', borderWidth: 1, borderColor: white(0.2), borderRadius: 22, padding: 24, gap: 12 }}>
              <Animated.View style={{ alignSelf: 'center', transform: [{ translateY: hover.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -8, 0] }) }] }}><Ball size={66} /></Animated.View>
              <Text style={[center, { fontSize: 36, fontFamily: F.head }]}>LigaTanaw</Text>
              <Text style={[center, { opacity: 0.8 }]}>Every team. Every round. Fair play.</Text>
              <Field icon="mail" label="Email" keyboardType="email-address" value={email} onChangeText={setEmail} />
              <Field icon="lock" label="Password" secureTextEntry={!show} value={password} onChangeText={setPassword} onSubmitEditing={submit}
                right={<Pressable onPress={() => setShow(!show)}><Text style={{ color: white(0.8) }}>{show ? 'Hide' : 'Show'}</Text></Pressable>} />
              <Pressable disabled={busy} onPress={submit} style={({ pressed }) => [s.btn, { paddingVertical: 14, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
                <Text style={s.btnText}>{busy ? 'Serving…' : 'Serve in  →'}</Text>
              </Pressable>
              <Text style={[center, { color: '#f2c14e', fontSize: 11, letterSpacing: 1.5 }]}>DEMO ACCOUNTS</Text>
              {[['Admin', 'admin@gmail.com', 'admin'], ['Manager', 'manager1@gmail.com', 'manager']].map(([role, e, p]) => (
                <View key={role} style={{ backgroundColor: white(0.08), borderRadius: 12, borderTopWidth: 3, borderTopColor: '#ee6c2b', padding: 10 }}>
                  <Text style={{ color: '#f2c14e', fontFamily: F.bold }}>{role}</Text>
                  <Text style={{ color: white(0.9), fontFamily: F.body }}>Email: {e}{'\n'}Password: {p}</Text>
                </View>
              ))}
              <Text style={[center, { opacity: 0.65, fontSize: 12 }]}>Bagong Tanaw Volleyball League</Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
