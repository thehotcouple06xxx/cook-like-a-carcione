import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BOOK, RECIPES } from '@/data/cookbook';
import { useSaved } from '@/state/store';
import { kit, PageHead, Panel } from '@/ui/kit';
import { Page } from '@/ui/Page';
import { C, F } from '@/ui/theme';
import { suggestIdea } from '../ideas';

function Row({ icon, title, sub, onPress }: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${title}. ${sub}`} style={({ pressed }) => [s.row, pressed && { opacity: 0.8 }]}>
      <Ionicons name={icon} size={26} color={C.accent} />
      <View style={{ flex: 1 }}>
        <Text style={s.rowTitle}>{title}</Text>
        <Text style={kit.hint}>{sub}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={C.muted} />
    </Pressable>
  );
}

export default function More() {
  const router = useRouter();
  const { avoid, mine } = useSaved();
  return (
    <Page>
      <PageHead kicker={`${BOOK.edition}`} title="More" />
      <Row icon="create-outline" title="Add my own recipe" sub={mine.length ? `${mine.length} of your own. Type one in or paste it` : 'Type one in or paste it. It stays on this device'} onPress={() => router.push('/my')} />
      <Row icon="bulb-outline" title="Your ideas shape this cookbook" sub="See what cooks asked for and what we built" onPress={() => router.push('/ideas')} />
      <Row icon="mail-outline" title="Suggest an idea" sub="A recipe, a fix or a new tool. We read every one" onPress={suggestIdea} />
      <Row icon="ban-outline" title="I don't eat…" sub={avoid.size ? `${avoid.size} picked. Recipes with a swap stay` : "Hide recipes with food you can't have"} onPress={() => router.push('/avoid')} />
      <Row icon="camera-outline" title="Photo credits" sub="Example photos, with thanks to each photographer" onPress={() => router.push('/credits')} />

      <Panel title="How it works">
        <Text style={kit.body}>
          <Text style={kit.bold}>Batch size. </Text>On a recipe, ×½, ×1, ×2 and ×4 change every amount that starts an ingredient line. 1 serving shows amounts for one plate when the recipe has them.
        </Text>
        <Text style={kit.body}>
          <Text style={kit.bold}>Cook mode. </Text>One step at a time in large text. Your screen stays on while it is open.
        </Text>
        <Text style={kit.body}>
          <Text style={kit.bold}>Shopping list. </Text>Add recipes, pick a cook day for each, and the same ingredients are added together. It tells you what to freeze and when to thaw.
        </Text>
        <Text style={kit.body}>
          <Text style={kit.bold}>My recipes. </Text>Add your own by typing or pasting. They scale, work in cook mode and go on the shopping list like any other, and they are kept only on this device.
        </Text>
        <Text style={kit.body}>
          <Text style={kit.bold}>Draft and Tested. </Text>A Tested recipe has been cooked in our kitchen as written. Drafts are written with care and still waiting for their turn.
        </Text>
        <Text style={kit.body}>
          <Text style={kit.bold}>Photos. </Text>They are example photos from other cooks, credited under each one, not from our kitchen. Real photos replace them as we cook.
        </Text>
        <Text style={kit.body}>
          <Text style={kit.bold}>Nutrition. </Text>Numbers are estimates from the ingredients, not lab-tested, and not medical advice.
        </Text>
        <Text style={kit.body}>
          <Text style={kit.bold}>Food safety. </Text>Cook to the temperatures in each recipe and check with a thermometer.
        </Text>
      </Panel>

      <Text style={s.foot}>
        Cook Like a Carcione {Constants.expoConfig?.version ?? ''} · {RECIPES.length} recipes{'\n'}Your recipes, favorites, lists and targets stay on this device.
      </Text>
    </Page>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.rule, borderRadius: 14, padding: 14, minHeight: 68 },
  rowTitle: { fontFamily: F.bodyBold, fontSize: 17, lineHeight: 23, color: C.ink },
  foot: { fontFamily: F.mono, fontSize: 12, lineHeight: 18, color: C.muted, textAlign: 'center', marginTop: 6 },
});
