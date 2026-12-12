import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DemoBadge, FadeIn, GhostButton, ScreenShell } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, shadows, type, useResponsive } from '@/lib/theme';

export default function GardenScreen() {
  const { plants, streak, focusMinutesToday, removePlant } = useApp();
  const { pad, contentMaxWidth, columns } = useResponsive();
  const totalMinutes = plants.filter((p) => !p.isDemo).reduce((s, p) => s + p.minutes, 0);
  const itemWidth = columns >= 3 ? '31%' : columns === 2 ? '47%' : '47%';
  return (
    <ScreenShell>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
          <Text style={styles.kicker}>YOUR GARDEN</Text>
          <Text style={styles.title}>Every session grows something</Text>
          <Text style={styles.body}>Plants are grown by finished focus sessions. You have {totalMinutes} real focus minutes in the garden and a {streak} day streak, with {focusMinutesToday} minutes today.</Text>
          {plants.length === 0 ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Nothing planted yet</Text>
              <Text style={styles.body}>Your garden is empty. Head to the Focus tab, finish one session, and your first plant will appear here.</Text>
            </View>
          ) : (
            <FadeIn index={0}>
              <View style={styles.grid}>
                {plants.map((p) => (
                  <View key={p.id} style={[styles.plantCard, { width: itemWidth as never }]}>
                    <Text style={styles.glyph}>{p.glyph}</Text>
                    <Text style={styles.plantName}>{p.species}</Text>
                    <Text style={styles.plantMeta}>{p.minutes} min session</Text>
                    <Text style={styles.plantMeta}>{p.dateLabel}</Text>
                    {p.isDemo ? <View style={{ marginTop: 6, alignItems: 'center' }}><DemoBadge /></View> : (
                      <GhostButton label="Remove" onPress={() => removePlant(p.id)} />
                    )}
                  </View>
                ))}
              </View>
            </FadeIn>
          )}
          <Text style={styles.body}>Demo plants are labelled DEMO and can be cleared in Settings. Your own plants stay until you remove them.</Text>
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
  body: { ...type.body, color: palette.body, marginTop: 8 },
  card: { backgroundColor: palette.paper, borderRadius: 28, padding: 18, marginTop: 16, borderWidth: 1, borderColor: palette.line, ...shadows.card },
  cardTitle: { ...type.subtitle, color: palette.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 16 },
  plantCard: { backgroundColor: palette.paper, borderRadius: 28, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: palette.line, ...shadows.card },
  glyph: { fontSize: 44 },
  plantName: { ...type.bodyStrong, color: palette.ink, marginTop: 6, textAlign: 'center' },
  plantMeta: { ...type.caption, color: palette.inkSoft, textAlign: 'center' },
});
