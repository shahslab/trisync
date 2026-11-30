// Colour palettes. Dark matches the Strava activity graphic (near-black cards, muted grey
// text, blue accents). Gradient themes paint a gradient behind the whole app and
// use translucent, tinted surfaces on top of it, built on a dark or light base.

// Corner radii: cards, cards inside cards, and buttons
const ROUND = { card: 10, inner: 8, pill: 8 }

const dark = {
  isDark: true,
  radius: ROUND,
  gradient: null,
  bg: '#0b0b0d',
  bgSolid: '#0b0b0d', // opaque stand-in for bg (text drawn on light fills, overlays)
  header: '#0b0b0d',
  tabBar: '#121214',
  surface: '#17171a',
  surfaceSolid: '#17171a', // menus and dialogs: opaque even in gradient themes
  surfaceRaised: '#222226',
  border: '#2a2a30',
  text: '#f4f4f5',
  subtle: '#8c8c94',
  disabled: '#3f3f46',
  planRing: '#3a3a40',
  primary: '#3b9eff', // same blue as secondary
  secondary: '#3b9eff', // blue, used by the Add a workout section
  onAccent: '#0b0b0d', // text on primary/status fills
  danger: '#f43f6b',
  dangerBorder: '#5a1a2b',
  status: { done: '#2fd36b', partial: '#ff8a3d', missed: '#f43f6b', upcoming: '#a1a1aa', skipped: '#8b7cf6' },
  race: '#facc15',
  strava: '#fc4c02', // Strava's brand orange, for the linked-activity badge
  cardShadow: {}, // flat panels: borders, no drop shadows
  overlay: 'rgba(0,0,0,0.7)',
}

const light = {
  isDark: false,
  radius: ROUND,
  gradient: null,
  bg: '#f4f4f5',
  bgSolid: '#f4f4f5',
  header: '#f4f4f5',
  tabBar: '#ffffff',
  surface: '#ffffff',
  surfaceSolid: '#ffffff',
  surfaceRaised: '#f4f4f5',
  border: '#e4e4e7',
  text: '#18181b',
  subtle: '#71717a',
  disabled: '#d4d4d8',
  planRing: '#d4d4d8',
  primary: '#2563eb',
  secondary: '#2563eb',
  onAccent: '#ffffff',
  danger: '#e11d48',
  dangerBorder: '#fecdd3',
  status: { done: '#16a34a', partial: '#ea580c', missed: '#e11d48', upcoming: '#71717a', skipped: '#7c3aed' },
  race: '#ca8a04',
  strava: '#fc4c02',
  cardShadow: {},
  overlay: 'rgba(24,24,27,0.45)',
}

// Translucent surfaces that let the gradient show through (blurred on web)
const glass = {
  dark: {
    header: 'transparent',
    tabBar: 'rgba(10,10,14,0.35)',
    surface: 'rgba(10,10,14,0.45)',
    surfaceRaised: 'rgba(255,255,255,0.07)',
    border: 'rgba(255,255,255,0.12)',
    planRing: 'rgba(255,255,255,0.22)',
    cardShadow: { backdropFilter: 'blur(18px)' },
  },
  light: {
    header: 'transparent',
    tabBar: 'rgba(255,255,255,0.45)',
    surface: 'rgba(255,255,255,0.55)',
    surfaceRaised: 'rgba(255,255,255,0.7)',
    border: 'rgba(255,255,255,0.85)',
    planRing: 'rgba(24,24,27,0.18)',
    cardShadow: { backdropFilter: 'blur(18px)' },
  },
  // Mid-tone gradients: smoky panels dark enough for light text on a mid-grey-blue backdrop
  mid: {
    header: 'transparent',
    tabBar: 'rgba(14,16,22,0.42)',
    surface: 'rgba(14,16,22,0.42)',
    surfaceRaised: 'rgba(255,255,255,0.10)',
    border: 'rgba(255,255,255,0.18)',
    planRing: 'rgba(255,255,255,0.30)',
    cardShadow: { backdropFilter: 'blur(18px)' },
  },
}

// Mid-tone gradients use the dark palette, with greys and a blue light enough to read
// on a backdrop that is neither dark nor light
const midText = { subtle: '#c3c7d0', disabled: 'rgba(255,255,255,0.28)', primary: '#7cc0ff', secondary: '#7cc0ff' }

// Discord-style gradient presets; `base` picks the palette underneath: 'dark', 'mid'
// (between dark and light) or 'light'
export const GRADIENTS = [
  { id: 'aurora', name: 'Aurora', base: 'dark', colors: ['#0f3b2c', '#13213f', '#2a1745'] },
  { id: 'ember', name: 'Ember', base: 'dark', colors: ['#4a1626', '#2a1530', '#121018'] },
  { id: 'midnight', name: 'Midnight', base: 'dark', colors: ['#101935', '#1f1446', '#0d0d1a'] },
  { id: 'lagoon', name: 'Lagoon', base: 'dark', colors: ['#063f47', '#0d2238', '#0a1420'] },
  { id: 'dusk', name: 'Dusk', base: 'mid', colors: ['#4d5b7c', '#6b5f8a', '#7a6670'] },
  { id: 'slate', name: 'Slate', base: 'mid', colors: ['#45525e', '#5d6b78', '#4a5566'] },
  { id: 'sage', name: 'Sage', base: 'mid', colors: ['#4f6b5e', '#5b7270', '#46596a'] },
  { id: 'harbor', name: 'Harbor', base: 'mid', colors: ['#3c6273', '#4f6488', '#5a5c7e'] },
  { id: 'plum', name: 'Plum', base: 'mid', colors: ['#614a6e', '#6e5876', '#4d5674'] },
  { id: 'mint', name: 'Mint', base: 'light', colors: ['#d4f5e4', '#cfe8f7'] },
  { id: 'peach', name: 'Peach', base: 'light', colors: ['#fde7c8', '#f9cfd8'] },
  { id: 'lavender', name: 'Lavender', base: 'light', colors: ['#e6dcfb', '#d3e4fb'] },
]

// units ('imperial' | 'metric') sets how estimated workout distances are shown
// workoutsBy: 'time' | 'distance', how timed rides and runs are shown (distanceEstimate.js)
export const DEFAULT_APPEARANCE = { mode: 'dark', gradientId: 'aurora', units: 'imperial', workoutsBy: 'time' }

// appearance: { mode: 'dark' | 'light' | 'gradient', gradientId }. Anything else (such as
// 'split', an appearance that became the app's only layout) shows Dark.
export function themeFor({ mode, gradientId }) {
  if (mode === 'light') return { ...light, name: 'light' }
  if (mode !== 'gradient') return { ...dark, name: 'dark' }

  const preset = GRADIENTS.find((g) => g.id === gradientId) || GRADIENTS[0]
  const base = preset.base === 'light' ? light : dark
  return {
    ...base,
    ...(preset.base === 'mid' ? midText : null),
    ...glass[preset.base],
    name: `gradient-${preset.id}`,
    gradient: preset.colors,
    bg: 'transparent',
    bgSolid: preset.colors[0],
  }
}
