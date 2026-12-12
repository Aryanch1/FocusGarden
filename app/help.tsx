import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GhostButton, GlassCard, HubHeader, ScreenShell } from '@/components/ui';
import { palette, type, useResponsive } from '@/lib/theme';
import { DEMO_NOTE, DISCLAIMER } from '@/lib/types';

const QA = [
  { q: 'How does FocusGarden work?', a: 'Add a few small tasks for today on the Tasks tab. On the Focus tab, pick a session length (25, 50 or 90 minutes, or your own), optionally pick the task you are focusing on, and start the timer. When the timer finishes, a plant grows in your Garden and the picked task ticks itself done.' },
  { q: 'How does the streak work?', a: 'A day counts toward your streak when you finish at least one focus session that day. The streak counts back from today, or from yesterday if today has no session yet, so one finished session a day keeps it growing.' },
  { q: 'What do DEMO and LIVE AI mean?', a: DEMO_NOTE + ' Coach tips are labelled DEMO when they come from the on-device demo coach, and LIVE AI when the hosted service answers. Both look at the same things: task progress, focus minutes today, your streak and the time of day.' },
  { q: 'Is this medical advice?', a: DISCLAIMER },
  { q: 'Who can see my garden?', a: 'Your tasks and plants stay on your device in this build. When accounts are set up, your data lives under your own account only, and nobody else can read it.' },
  { q: 'Do my choices carry over between visits?', a: 'Your timer length and picked task start fresh every visit. Your history of finished sessions is saved and shown in History and Settings, where you can reuse a past task or clear the history at any time.' },
];
export default function HelpScreen() {
  const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  return (<ScreenShell><SafeAreaView style={styles.safe} edges={['top']}><ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}><HubHeader title="Help" /><Text style={styles.body}>{DISCLAIMER}</Text><View style={{ height: 12 }} />{QA.map((item) => (<View key={item.q} style={{ marginBottom: 12 }}><GlassCard><Text style={type.subtitle}>{item.q}</Text><Text style={styles.body}>{item.a}</Text></GlassCard></View>))}<GhostButton label="Back to Settings" onPress={() => router.replace('/settings')} /></ScrollView></SafeAreaView></ScreenShell>);
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 10, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  body: { ...type.body, color: palette.body, marginTop: 6 },
});
