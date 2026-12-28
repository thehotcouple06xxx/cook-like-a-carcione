import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from 'react-native';

import { memberLine, timeRange, visibleMembers } from '@/core/families';
import { FAMILIES } from '@/state/book';
import { useSaved } from '@/state/store';
import { Button, kit, PageHead, Panel, TextLink } from '@/ui/kit';
import { Page } from '@/ui/Page';
import { RecipeRow } from '@/ui/RecipeRow';

/** Every version of one dish, each with a line on what sets it apart. */
export default function FamilyScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const router = useRouter();
  const { avoid, favorites } = useSaved();
  const family = FAMILIES.find((f) => f.name === name);
  if (!family) {
    return (
      <Page>
        <PageHead title="Not found" />
        <Button label="All recipes" onPress={() => router.back()} />
      </Page>
    );
  }
  const shown = visibleMembers(family, avoid);
  const hidden = family.recipes.length - shown.length;
  return (
    <Page>
      <PageHead kicker={`${shown.length} ways to make it${timeRange(shown) ? ` · ${timeRange(shown)}` : ''}`} title={family.name} />
      <TextLink label="‹ All recipes" a11yLabel="Back to all recipes" onPress={() => router.back()} />
      <Panel title="Pick your version" hint="Same dish, different ways. Each line says what sets that version apart.">
        {shown.map((r) => (
          <RecipeRow
            key={r.id}
            recipe={r}
            detail={`${favorites.has(r.id) ? '★ ' : ''}${memberLine(r)}${r.status === 'Tested' ? ' · Tested' : ''}`}
            onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: r.id } })}
          />
        ))}
        {hidden ? (
          <Text style={kit.hint}>
            {hidden} more {hidden === 1 ? 'version is' : 'versions are'} hidden by your "I don't eat" choices.
          </Text>
        ) : null}
      </Panel>
    </Page>
  );
}
