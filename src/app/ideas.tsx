import { useRouter } from 'expo-router';
import { Linking, Text, View } from 'react-native';

import { BOOK } from '@/data/cookbook';
import { SUPPORT_EMAIL, YOU_ASKED } from '@/data/youAsked';
import { Button, kit, PageHead, Panel, TextLink } from '@/ui/kit';
import { Page } from '@/ui/Page';

export function suggestIdea() {
  const subject = encodeURIComponent('Idea for Cook Like a Carcione');
  const body = encodeURIComponent(`My idea:\n\n\n(${BOOK.edition})`);
  Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`).catch(() => {});
}

export default function Ideas() {
  const router = useRouter();
  return (
    <Page>
      <TextLink label="‹ Back" a11yLabel="Back" onPress={() => router.back()} />
      <PageHead kicker="We read every one" title="Your ideas shape this cookbook" sub="Want a recipe, a fix or a new tool? Tell us. This app is built from what cooks ask for." />
      <Button label="Suggest an idea" onPress={suggestIdea} />
      <Text style={kit.hint}>Opens your email app with a note to {SUPPORT_EMAIL}. Nothing is sent until you press send.</Text>
      <Panel title="You asked, we built it" hint={YOU_ASKED.length ? undefined : 'This list fills up as your ideas are built. Be the first.'}>
        {YOU_ASKED.map((y, i) => (
          <View key={i} style={{ gap: 2 }}>
            <Text style={kit.bold}>“{y.asked}”</Text>
            <Text style={kit.body}>{y.built}</Text>
            <Text style={kit.mono}>Version {y.version}</Text>
          </View>
        ))}
      </Panel>
    </Page>
  );
}
