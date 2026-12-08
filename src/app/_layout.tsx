import { IBMPlexMono_500Medium } from '@expo-google-fonts/ibm-plex-mono/500Medium';
import { Oswald_500Medium } from '@expo-google-fonts/oswald/500Medium';
import { Oswald_700Bold } from '@expo-google-fonts/oswald/700Bold';
import { SourceSans3_400Regular } from '@expo-google-fonts/source-sans-3/400Regular';
import { SourceSans3_700Bold } from '@expo-google-fonts/source-sans-3/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { SavedProvider, useSaved } from '@/state/store';
import { C } from '@/ui/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Oswald_500Medium,
    Oswald_700Bold,
    SourceSans3_400Regular,
    SourceSans3_700Bold,
    IBMPlexMono_500Medium,
  });
  if (!loaded && !error) return null;
  return (
    <SavedProvider>
      <Screens />
    </SavedProvider>
  );
}

/** Shown once the person's saved things are read, so an early tap is never lost. */
function Screens() {
  const { ready } = useSaved();
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.paper } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="avoid" options={{ presentation: 'modal' }} />
        <Stack.Screen name="ideas" />
        <Stack.Screen name="my" options={{ gestureEnabled: false }} />
        <Stack.Screen name="family/[name]" />
        <Stack.Screen name="credits" />
        <Stack.Screen name="recipe/[id]" />
        <Stack.Screen name="cook/[id]" options={{ presentation: 'fullScreenModal', contentStyle: { backgroundColor: C.black } }} />
      </Stack>
    </>
  );
}
