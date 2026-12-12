import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';

export function Ball({ size = 64 }) {
  return (
    <Svg viewBox="0 0 100 100" width={size} height={size}>
      <Defs><RadialGradient id="b" cx="35%" cy="30%" r="80%"><Stop offset="0" stopColor="#fffdf2" /><Stop offset="1" stopColor="#f2c14e" /></RadialGradient></Defs>
      <Circle cx="50" cy="50" r="46" fill="url(#b)" stroke="#c28f1c" strokeWidth="2" />
      <G fill="none" stroke="#b3801a" strokeWidth="3" strokeLinecap="round">
        {[0, 120, 240].map((a) => <Path key={a} d="M50 50 Q54 20 88 18" transform={`rotate(${a} 50 50)`} />)}
      </G>
    </Svg>
  );
}

export function useLoop(duration: number, delay = 0) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.sequence([Animated.delay(delay), Animated.loop(Animated.timing(v, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' }))]);
    a.start();
    return () => a.stop();
  }, [v, duration, delay]);
  return v;
}

// [left %, size, seconds, delay s]
const FLOATERS = [[6, 34, 18, 0], [18, 22, 24, 6], [30, 46, 21, 3], [58, 38, 19, 1], [70, 24, 25, 8], [84, 44, 22, 4]];

function Floater({ f: [left, size, dur, delay], h }: { f: number[]; h: number }) {
  const v = useLoop(dur * 1000, delay * 500);
  return (
    <Animated.View style={{ position: 'absolute', left: `${left}%`, bottom: -80, opacity: 0.22,
      transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -(h + 160)] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
      <Ball size={size} />
    </Animated.View>
  );
}

export function Background({ light }: { light?: boolean }) {
  const { width: w, height: h } = useWindowDimensions();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const rally = useLoop(14000);
  const spin = useLoop(1600);
  const glow = useLoop(12000);
  const line = light ? 'rgba(29,79,145,.12)' : 'rgba(255,255,255,.18)';
  const blob = (color: string, pos: object, dx: number) => (
    <Animated.View style={[{ position: 'absolute', width: w * 0.9, height: w * 0.9, borderRadius: w, backgroundColor: color, ...pos },
      { transform: [{ translateX: glow.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, dx, 0] }) }] }]} />
  );
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: light ? '#f6f3ec' : '#0b1f3a', overflow: 'hidden', pointerEvents: 'none' }]}>
      {mounted && <>
      {blob(light ? 'rgba(238,108,43,.10)' : 'rgba(238,108,43,.35)', { left: -w * 0.35, top: -w * 0.35 }, w * 0.12)}
      {blob(light ? 'rgba(79,143,224,.10)' : 'rgba(79,143,224,.28)', { right: -w * 0.35, top: h * 0.15 }, -w * 0.14)}
      <View style={{ position: 'absolute', left: -20, right: -20, bottom: 0, height: h * 0.3, borderWidth: 3, borderColor: line, transform: [{ perspective: 500 }, { rotateX: '50deg' }] }}>
        <View style={{ position: 'absolute', left: '50%', height: '100%', width: 3, backgroundColor: line }} />
      </View>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: h * 0.24, height: 36, flexDirection: 'row', borderTopWidth: 4, borderColor: line }}>
        {Array.from({ length: 24 }, (_, i) => <View key={i} style={{ flex: 1, borderRightWidth: 1, borderBottomWidth: 1, borderColor: line }} />)}
      </View>
      {FLOATERS.map((f, i) => <Floater key={i} f={f} h={h} />)}
      <Animated.View style={{ position: 'absolute', left: 0, bottom: h * 0.26, opacity: light ? 0.35 : 1, transform: [
        { translateX: rally.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-40, w - 32, -40] }) },
        { translateY: rally.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -h * 0.3, 0, -h * 0.3, 0] }) },
        { rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
        <Ball size={72} />
      </Animated.View>
      </>}
    </View>
  );
}
