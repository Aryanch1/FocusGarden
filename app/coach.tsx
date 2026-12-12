import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge, BouncingDots, GlassCard, PrimaryButton, ScreenShell } from '@/components/ui';
import { fetchCoachTip } from '@/lib/ai';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { DISCLAIMER, type CoachResult } from '@/lib/types';

export default function CoachScreen() {
  const { tasks, streak, focusMinutesToday } = useApp();
  const { pad, contentMaxWidth } = useResponsive();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CoachResult | null>(null);
  const done = tasks.filter((t) => t.done).length;
  const run = async () => {
    setBusy(true);
    const r = await fetchCoachTip({ tasksDone: done, tasksTotal: tasks.length || 4, focusMinutesToday, streak, hour: new Date().getHours() });
    setResult(r); setBusy(false);
  };
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <Text style={styles.kicker}>YOUR FOCUS COACH</Text>
          <Text style={styles.title}>One practical tip</Text>
          <Text style={styles.body}>The coach looks at today tasks ({done} of {tasks.length || 4} done), your {focusMinutesToday} focus minutes today, your {streak} day streak and the time of day, then offers one short productivity tip. Tips from the hosted service are labelled LIVE AI; tips made on this device are labelled DEMO.</Text>
          <View style={{ height: 14 }} />
          {busy ? <BouncingDots /> : <PrimaryButton label={result ? 'Get a fresh tip' : 'Ask the coach'} onPress={() => { void run(); }} />}
          {result ? (
            <View style={{ marginTop: 18 }}>
              <GlassCard>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={type.subtitle}>Your tip</Text>
                  <Badge label={result.source === 'live' ? 'LIVE AI' : 'DEMO'} tone={result.source === 'live' ? 'live' : 'demo'} />
                </View>
                <Text style={styles.tip}>{result.tip}</Text>
              </GlassCard>
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Text style={type.subtitle}>No tip yet</Text>
              <Text style={styles.body}>Tap Ask the coach and your tip will appear here, in place, with its DEMO or LIVE AI label. While it works you will see three soft bouncing dots, never a frozen screen.</Text>
            </View>
          )}
          <Text style={styles.disclaimer}>{DISCLAIMER}</Text>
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
  body: { ...type.body, color: palette.body, marginTop: 6, lineHeight: 21 },
  tip: { ...type.body, color: palette.ink, marginTop: 10, fontSize: 17, lineHeight: 25 },
  emptyCard: { backgroundColor: palette.mistCard, borderRadius: 28, padding: 18, marginTop: 18, borderWidth: 1, borderColor: palette.line },
  disclaimer: { ...type.caption, color: palette.inkLight, marginTop: 18, lineHeight: 18 },
});
