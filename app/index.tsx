import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Svg, { Circle } from 'react-native-svg';
import { Chip, FadeIn, GhostButton, PrimaryButton, ScreenShell, SproutRefresh } from '@/components/ui';
import { buildDemoTip } from '@/lib/demoCoach';
import { SproutMark } from '@/lib/icons';
import { useApp } from '@/lib/store';
import { palette, shadows, type, useResponsive } from '@/lib/theme';
import { DISCLAIMER, PRESETS, mmss } from '@/lib/types';

function TimerDial({ progress, label, sub }: { progress: number; label: string; sub: string }) {
  const size = 248; const stroke = 16; const r = (size - stroke) / 2; const c = 2 * Math.PI * r;
  const filled = Math.min(1, Math.max(0, progress));
  return (
    <View style={{ width: size, height: size, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={palette.surfaceSoft} strokeWidth={stroke} fill="#FFFDF7" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={palette.marigold} strokeWidth={stroke} fill="none"
          strokeDasharray={String(c)} strokeDashoffset={c * (1 - filled)} strokeLinecap="round"
          transform={'rotate(-90 ' + size / 2 + ' ' + size / 2 + ')'} />
      </Svg>
      <SproutMark size={52} fill={filled} />
      <Text style={styles.dialTime}>{label}</Text>
      <Text style={styles.dialSub}>{sub}</Text>
    </View>
  );
}

export default function FocusScreen() {
  const { tasks, plants, streak, focusMinutesToday, sessionsToday, completeSession } = useApp();
  const router = useRouter();
  const { pad, contentMaxWidth, twoPane } = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const [preset, setPreset] = useState<number>(25);
  const [custom, setCustom] = useState('');
  const [taskLabel, setTaskLabel] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(25 * 60);
  const [grownNote, setGrownNote] = useState<string | null>(null);
  const [totalSec, setTotalSec] = useState(25 * 60);
  const onRefresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 900); };
  const openTasks = tasks.filter((t) => !t.done);
  const doneCount = tasks.filter((t) => t.done).length;
  const tip = buildDemoTip({ tasksDone: doneCount, tasksTotal: tasks.length || 4, focusMinutesToday, streak, hour: new Date().getHours() });
  const gardenPlants = plants.slice(0, 8);

  const chooseMinutes = (m: number) => {
    if (running) return;
    const mins = Math.max(1, Math.min(240, Math.round(m)));
    setPreset(mins); setTotalSec(mins * 60); setRemaining(mins * 60); setGrownNote(null);
  };
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setRunning(false);
          const plant = completeSession(Math.round(totalSec / 60), taskLabel);
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setGrownNote(plant ? 'Session complete. A ' + plant.species + ' grew in your garden.' : 'Session complete. A new plant grew in your garden.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, totalSec, completeSession, taskLabel]);

  const progress = 1 - remaining / Math.max(1, totalSec);
  const dial = (
    <View style={styles.card}>
      <View style={styles.cardHead}>
        <Text style={styles.cardTitle}>Focus session</Text>
        <Text style={styles.cardCount}>{sessionsToday} today</Text>
      </View>
      <TimerDial progress={running || remaining < totalSec ? progress : 0} label={mmss(remaining)} sub={running ? 'Focusing now. Breathe and stay with one thing.' : 'Pick a length, then start.'} />
      <View style={styles.chipRow}>
        {PRESETS.map((m) => (<Chip key={m} label={m + ' min'} selected={preset === m} onPress={() => chooseMinutes(m)} />))}
      </View>
      <CustomMinutes value={custom} onChange={(v) => { setCustom(v); const n = parseInt(v, 10); if (!Number.isNaN(n) && n > 0) chooseMinutes(n); }} disabled={running} />
      <Text style={styles.body}>Focus on one task (optional):</Text>
      <View style={styles.chipRow}>
        <Chip label="No task" selected={taskLabel === null} onPress={() => setTaskLabel(null)} />
        {openTasks.map((t) => (<Chip key={t.id} label={t.label} selected={taskLabel === t.label} onPress={() => setTaskLabel(t.label)} />))}
      </View>
      {running ? (
        <GhostButton label="Pause session" onPress={() => setRunning(false)} />
      ) : remaining < totalSec && remaining > 0 ? (
        <><PrimaryButton label="Resume session" onPress={() => setRunning(true)} /><View style={{ height: 10 }} /><GhostButton label="Reset timer" onPress={() => chooseMinutes(preset)} /></>
      ) : (
        <PrimaryButton label="Start focusing" onPress={() => { setGrownNote(null); setRunning(true); }} />
      )}
      {grownNote ? <Text style={styles.grown}>{grownNote}</Text> : null}
      <Text style={styles.finePrint}>Finishing a session grows a plant and, if you picked a task, ticks it done.</Text>
    </View>
  );
  const side = (
    <View style={{ flex: twoPane ? 1 : undefined }}>
      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Text style={styles.cardTitle}>Today at a glance</Text>
          <SproutRefresh active={refreshing} onPress={onRefresh} />
        </View>
        <View style={styles.statRow}>
          <View style={styles.stat}><Text style={styles.statNum}>{focusMinutesToday}</Text><Text style={styles.statLabel}>focus minutes today</Text></View>
          <View style={styles.stat}><Text style={styles.statNum}>{streak}</Text><Text style={styles.statLabel}>day streak</Text></View>
          <View style={styles.stat}><Text style={styles.statNum}>{doneCount}/{tasks.length}</Text><Text style={styles.statLabel}>tasks done</Text></View>
        </View>
        <Text style={styles.body}>{tip.tip}</Text>
        <View style={{ height: 10 }} />
        <GhostButton label="Open the coach" onPress={() => router.push('/coach')} />
      </View>
      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Text style={styles.cardTitle}>Your garden strip</Text>
          <GhostButton label="Garden" onPress={() => router.push('/garden')} />
        </View>
        {gardenPlants.length === 0 ? (
          <Text style={styles.body}>No plants yet. Finish your first focus session and your first plant will grow here.</Text>
        ) : (
          <View style={styles.strip}>
            {gardenPlants.map((p) => (
              <View key={p.id} style={styles.stripItem}>
                <Text style={styles.stripGlyph}>{p.glyph}</Text>
                <Text style={styles.stripLabel}>{p.species}</Text>
                <Text style={styles.stripMeta}>{p.minutes} min{p.isDemo ? ' DEMO' : ''}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Text style={styles.cardTitle}>Tasks for today</Text>
          <GhostButton label="Tasks" onPress={() => router.push('/tasks')} />
        </View>
        {tasks.length === 0 ? (
          <Text style={styles.body}>Your task list is empty. Add a few small tasks for today on the Tasks tab.</Text>
        ) : tasks.slice(0, 4).map((t) => (
          <Text key={t.id} style={[styles.body, t.done && styles.taskDone]}>{t.done ? 'Done: ' : 'Open: '}{t.label}{t.isDemo ? ' DEMO' : ''}</Text>
        ))}
      </View>
    </View>
  );
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.forest} />}
          contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <FadeIn index={0}>
            <View style={styles.heroRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.kicker}>FOCUSGARDEN</Text>
                <Text style={styles.display}>Grow your focus.</Text>
                <Text style={styles.body}>One calm session at a time. Every finished session grows a plant.</Text>
              </View>
              <SproutMark size={64} fill={0.7} />
            </View>
          </FadeIn>
          {twoPane ? (
            <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>{dial}</View>
              <View style={{ flex: 1 }}>{side}</View>
            </View>
          ) : (<>{dial}{side}</>)}
          <Text style={styles.finePrint}>{DISCLAIMER}</Text>
        </ScrollView>
      </SafeAreaView>
    </ScreenShell>
  );
}

function CustomMinutes({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
  const { TextInput } = require('react-native');
  return (
    <View style={{ marginBottom: 12 }}>
      <TextInput value={value} onChangeText={(v: string) => onChange(v.replace(/[^0-9]/g, '').slice(0, 3))} editable={!disabled}
        keyboardType="number-pad" placeholder="Custom minutes, for example 35" placeholderTextColor={palette.inkLight}
        style={styles.customInput} accessibilityLabel="Custom session minutes" />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 8, paddingBottom: 28, alignSelf: 'center', width: '100%' },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  kicker: { ...type.label, color: palette.marigoldDeep },
  display: { fontFamily: 'Poppins_800ExtraBold', fontSize: 38, lineHeight: 44, color: palette.ink, marginTop: 4 },
  card: { backgroundColor: palette.paper, borderRadius: 28, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: palette.line, ...shadows.card },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardTitle: { ...type.subtitle, color: palette.ink },
  cardCount: { ...type.caption, color: palette.inkSoft },
  body: { ...type.body, color: palette.body, marginTop: 6 },
  finePrint: { ...type.caption, color: palette.inkLight, marginTop: 12, lineHeight: 17 },
  dialTime: { fontFamily: 'Poppins_800ExtraBold', fontSize: 44, lineHeight: 50, color: palette.forestDeep, marginTop: 2 },
  dialSub: { ...type.caption, color: palette.inkSoft, textAlign: 'center', paddingHorizontal: 40 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 },
  customInput: { backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.line, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: palette.ink },
  grown: { ...type.bodyStrong, color: palette.forest, marginTop: 12 },
  statRow: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, backgroundColor: palette.forestSoft, borderRadius: 20, padding: 12, alignItems: 'center' },
  statNum: { fontFamily: 'Poppins_800ExtraBold', fontSize: 26, lineHeight: 30, color: palette.forestDeep },
  statLabel: { ...type.caption, color: palette.inkSoft, textAlign: 'center' },
  strip: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stripItem: { width: 76, alignItems: 'center', backgroundColor: palette.marigoldSoft, borderRadius: 20, paddingVertical: 10, paddingHorizontal: 4 },
  stripGlyph: { fontSize: 28 },
  stripLabel: { fontSize: 11, fontWeight: '700', color: palette.ink, textAlign: 'center' },
  stripMeta: { fontSize: 10, color: palette.inkSoft, textAlign: 'center' },
  taskDone: { textDecorationLine: 'line-through', color: palette.inkLight },
});
