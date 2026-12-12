import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Pressable } from 'react-native';
import { DemoBadge, FadeIn, Field, GhostButton, PrimaryButton, ScreenShell } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, shadows, type, useResponsive } from '@/lib/theme';

export default function TasksScreen() {
  const { tasks, toggleTask, addTask, removeTask, resetTasks } = useApp();
  const { pad, contentMaxWidth } = useResponsive();
  const [label, setLabel] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const done = tasks.filter((t) => t.done).length;
  const submit = () => {
    if (!label.trim()) { setNote('Write a task first, in the field above.'); return; }
    addTask(label); setLabel(''); setNote('Task added. It is at the bottom of your list.');
  };
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <Text style={styles.kicker}>TASKS FOR TODAY</Text>
          <Text style={styles.title}>Small list, clear day</Text>
          <Text style={styles.body}>Keep today short and finishable. Tick a task when it is done, or finish a focus session on it from the Focus tab and it ticks itself.</Text>
          <FadeIn index={0}>
            <View style={styles.card}>
              <View style={styles.cardHead}><Text style={styles.cardTitle}>Today</Text><Text style={styles.cardCount}>{done} of {tasks.length} done</Text></View>
              {tasks.length === 0 ? (
                <Text style={styles.body}>Your list is empty. Add your first task below and give it one focus session.</Text>
              ) : tasks.map((t) => (
                <View key={t.id} style={styles.row}>
                  <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); toggleTask(t.id); }} accessibilityRole="button" accessibilityLabel={(t.done ? 'Untick ' : 'Tick ') + t.label} style={[styles.box, t.done && styles.boxDone]}>
                    <Text style={styles.tick}>{t.done ? '✓' : ''}</Text>
                  </Pressable>
                  <Text style={[styles.rowLabel, t.done && styles.rowDone]}>{t.label}{t.isDemo ? ' DEMO' : ''}</Text>
                  <Pressable onPress={() => removeTask(t.id)} accessibilityRole="button" accessibilityLabel={'Remove ' + t.label} style={styles.removeBtn}>
                    <Text style={styles.removeText}>Remove</Text>
                  </Pressable>
                </View>
              ))}
              {tasks.some((t) => t.isDemo) ? <DemoBadge /> : null}
            </View>
          </FadeIn>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Add a task</Text>
            <Field label="Task for today" placeholder="For example, write the first draft" value={label} onChangeText={setLabel} />
            <PrimaryButton label="Add task" onPress={submit} />
            {note ? <Text style={styles.note}>{note}</Text> : null}
            <View style={{ height: 10 }} />
            <GhostButton label="Start the day fresh (untick all)" onPress={() => { resetTasks(); setNote('Every task is unticked. Today starts fresh.'); }} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </ScreenShell>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 10, paddingBottom: 28, alignSelf: 'center', width: '100%' },
  kicker: { ...type.label, color: palette.marigoldDeep },
  title: { fontFamily: 'Poppins_800ExtraBold', fontSize: 32, lineHeight: 38, color: palette.ink, marginTop: 6 },
  body: { ...type.body, color: palette.body, marginTop: 6 },
  card: { backgroundColor: palette.paper, borderRadius: 28, padding: 18, marginTop: 16, borderWidth: 1, borderColor: palette.line, ...shadows.card },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { ...type.subtitle, color: palette.ink },
  cardCount: { ...type.caption, color: palette.inkSoft },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
  box: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: palette.forest, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.surface },
  boxDone: { backgroundColor: palette.forest },
  tick: { color: '#FFF8EC', fontWeight: '800', fontSize: 15 },
  rowLabel: { ...type.body, color: palette.ink, flex: 1 },
  rowDone: { textDecorationLine: 'line-through', color: palette.inkLight },
  removeBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
  removeText: { ...type.caption, color: palette.error },
  note: { ...type.bodyStrong, color: palette.forest, marginTop: 12 },
});
