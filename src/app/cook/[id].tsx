import { useKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBook } from '@/state/book';
import { Button, RichText } from '@/ui/kit';
import { C, F, MAX_W } from '@/ui/theme';

/** One step at a time, big text, and the screen stays awake while it is open. */
export default function CookMode() {
  useKeepAwake();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const r = useBook().byId(id);
  const steps = r?.steps.length ?? 0;
  useEffect(() => {
    // VoiceOver says where you are each time the step changes.
    if (steps) AccessibilityInfo.announceForAccessibility(`Step ${step + 1} of ${steps}`);
  }, [step, steps]);
  if (!r) {
    return (
      <View style={[s.page, { paddingTop: insets.top + 40, paddingHorizontal: 20 }]}>
        <Button label="Back" onPress={() => router.back()} />
      </View>
    );
  }
  const n = r.steps.length;
  const [lead, body] = r.steps[step];
  const last = step === n - 1;

  return (
    <View style={[s.page, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 12, paddingLeft: Math.max(20, insets.left), paddingRight: Math.max(20, insets.right) }]}>
      <View style={s.inner}>
        <View style={s.top}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Close cook mode" hitSlop={10} style={s.close}>
            <Text style={s.closeText}>✕</Text>
          </Pressable>
          <Text style={s.title} numberOfLines={1}>
            {r.title}
          </Text>
          <Text style={s.count} maxFontSizeMultiplier={1.4}>
            Step {step + 1} of {n}
          </Text>
        </View>
        <View style={s.bar} accessible={false}>
          <View style={[s.barFill, { width: `${((step + 1) / n) * 100}%` }]} />
        </View>

        <ScrollView key={step} style={{ flex: 1 }} contentContainerStyle={{ paddingVertical: 20 }}>
          <Text style={s.stepNo}>{step + 1}</Text>
          {lead ? <Text style={s.lead}>{lead}</Text> : null}
          <RichText text={body} style={s.body} />
        </ScrollView>

        <View style={s.nav}>
          {step > 0 ? <Button label="Back" ghost onPress={() => setStep(step - 1)} style={{ flex: 1 }} /> : null}
          <Button label={last ? 'Done' : 'Next step'} onPress={() => (last ? router.back() : setStep(step + 1))} style={{ flex: 2 }} />
        </View>
        <Text style={s.awake}>Your screen stays on while you cook.</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.black },
  inner: { flex: 1, width: '100%', maxWidth: MAX_W, alignSelf: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginLeft: -10 },
  closeText: { color: C.ink, fontSize: 22 },
  title: { flex: 1, fontFamily: F.mono, fontSize: 12, letterSpacing: 0.6, textTransform: 'uppercase', color: C.muted },
  count: { fontFamily: F.mono, fontSize: 13, color: C.accent },
  bar: { height: 5, backgroundColor: C.card2, borderRadius: 3, marginTop: 6, overflow: 'hidden' },
  barFill: { height: 5, backgroundColor: C.accent },
  stepNo: { fontFamily: F.display, fontSize: 64, lineHeight: 72, color: C.accent },
  lead: { fontFamily: F.display, fontSize: 30, lineHeight: 38, color: '#F5EFE6', textTransform: 'uppercase', letterSpacing: 0.4, marginTop: 4 },
  body: { fontFamily: F.body, fontSize: 24, lineHeight: 36, color: '#F5EFE6', marginTop: 16 },
  nav: { flexDirection: 'row', gap: 12 },
  awake: { fontFamily: F.body, fontSize: 13, color: C.muted, textAlign: 'center', marginTop: 10 },
});
