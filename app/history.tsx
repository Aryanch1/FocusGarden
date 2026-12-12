import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DemoBadge, HubHeader, ScreenShell } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, shadows, type, useResponsive } from '@/lib/theme';
import { timeLabel } from '@/lib/types';

export default function HistoryScreen() {
  const { plants, history, streak } = useApp();
  const { pad, contentMaxWidth } = useResponsive();
  const real = plants.filter((p) => !p.isDemo);
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <HubHeader title="History" />
          <Text style={styles.kicker}>PAST SESSIONS</Text>
          <Text style={styles.title}>{streak} day streak</Text>
          <Text style={styles.body}>Your finished focus sessions, newest first. History is also saved in Settings, where you can reuse a past task or clear it.</Text>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Finished sessions</Text>
            {real.length === 0 ? (
              <Text style={styles.body}>No sessions yet. Finish one on the Focus tab and it will appear here.</Text>
            ) : real.map((p) => (
              <View key={p.id} style={styles.row}>
                <Text style={styles.glyph}>{p.glyph}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowLabel}>{p.species} · {p.minutes} min</Text>
                  <Text style={styles.rowMeta}>{p.dateLabel} · {timeLabel(p.at)}</Text>
                </View>
              </View>
            ))}
            {plants.some((p) => p.isDemo) ? <View style={{ marginTop: 8 }}><DemoBadge /></View> : null}
          </View>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Session log</Text>
            {history.length === 0 ? <Text style={styles.body}>Nothing logged yet.</Text> : history.map((h) => (
              <Text key={h.id} style={styles.body}>{h.title} · {timeLabel(h.at)}</Text>
            ))}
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
  cardTitle: { ...type.subtitle, color: palette.ink, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 },
  glyph: { fontSize: 26 },
  rowLabel: { ...type.bodyStrong, color: palette.ink },
  rowMeta: { ...type.caption, color: palette.inkSoft },
});
