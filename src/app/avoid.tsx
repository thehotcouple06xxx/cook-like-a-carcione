import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { AVOID } from '@/core/browse';
import { useSaved } from '@/state/store';
import { Button, Chip, kit, PageHead, Panel } from '@/ui/kit';
import { Page } from '@/ui/Page';

export default function AvoidScreen() {
  const router = useRouter();
  const { avoid, toggleAvoid } = useSaved();
  return (
    <Page>
      <PageHead kicker="Saved on this device" title="I don't eat…" />
      <Panel
        title="Tap what you avoid"
        hint="Recipes with these are hidden, unless the recipe has a written swap. Then it stays, marked Swap available, and the swap is shown first. Seafood dishes are always hidden when Seafood is picked.">
        <View style={kit.wrapRow}>
          {AVOID.map(([k, label]) => (
            <Chip key={k} label={label} on={avoid.has(k)} tone="ember" onPress={() => toggleAvoid(k)} />
          ))}
        </View>
      </Panel>
      <Panel title="Allergies" hint="Tags come from each recipe's ingredient list and can miss things. Always read the labels on what you buy. This is not medical advice." />
      <Button label="Done" onPress={() => router.back()} />
    </Page>
  );
}
