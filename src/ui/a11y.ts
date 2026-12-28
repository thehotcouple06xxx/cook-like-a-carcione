/** Screen reader and text size helpers shared by the screens. */
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, useWindowDimensions } from 'react-native';

/** True while VoiceOver (or TalkBack) is on. */
export function useScreenReader(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isScreenReaderEnabled()
      .then((v) => {
        if (live) setOn(v);
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setOn);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return on;
}

/** Say something the screen only shows. Silent when no screen reader is on. */
export function say(text: string) {
  if (text) AccessibilityInfo.announceForAccessibility(text);
}

/**
 * Say a line that changes while the person works (a count of results), once it has been
 * still for a moment. Nothing is said for the value the screen opened with.
 */
export function useSayWhenChanged(text: string, waitMs = 700) {
  const last = useRef(text);
  useEffect(() => {
    if (text === last.current) return;
    const timer = setTimeout(() => {
      last.current = text;
      say(text);
    }, waitMs);
    return () => clearTimeout(timer);
  }, [text, waitMs]);
}

/** The person's text size setting, 1 at the standard size. */
export function useTextScale(): number {
  return useWindowDimensions().fontScale || 1;
}

/**
 * How much larger reading text is drawn on an iPad, which sits further from the eyes than
 * a phone in the hand. A phone on its side is not an iPad: both sides must be wide.
 */
export function useReadScale(): number {
  const { width, height } = useWindowDimensions();
  return Math.min(width, height) >= 700 ? 1.2 : 1;
}
