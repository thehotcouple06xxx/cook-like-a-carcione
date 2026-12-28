/** The cookbook's Smokehouse look: always-dark charcoal, amber, ember. */
export const C = {
  paper: '#141414',
  card: '#1D1C1A',
  card2: '#24221F',
  ink: '#EFE9E1',
  muted: '#A89F94',
  rule: '#3A3530',
  /** Edge of a chip: light enough to read as a button on a card. */
  chipEdge: '#6B6258',
  accent: '#E8A33D',
  accentSoft: '#2C2418',
  ember: '#E5603A',
  emberSoft: '#33201A',
  ok: '#8BB174',
  okSoft: '#1E2A1A',
  black: '#0A0A0A',
};
export const F = {
  display: 'Oswald_700Bold',
  displayMed: 'Oswald_500Medium',
  body: 'SourceSans3_400Regular',
  bodyBold: 'SourceSans3_700Bold',
  mono: 'IBMPlexMono_500Medium',
};
/** Widest a page of text gets on an iPad. */
export const MAX_W = 760;

/**
 * Largest text size setting each kind of text follows (`maxFontSizeMultiplier`). Recipe
 * text, cook mode and ordinary sentences have no cap. Dense chrome has one, so a chip or a
 * tab label never outgrows its place, and headings that are already large stop where a
 * long word still fits a phone.
 */
export const CAP = {
  /** Chips, tags, buttons, small labels, numbers in boxes. */
  chrome: 1.8,
  /** Tab labels, badges and symbols drawn as text. */
  tight: 1.4,
  /** Screen titles and other display headings. */
  heading: 1.5,
  /** The grey line of explanation under a heading, and the credit under a photo. */
  note: 2.2,
};
