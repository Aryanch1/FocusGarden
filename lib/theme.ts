import { useWindowDimensions } from 'react-native';
/**
 * FocusGarden design tokens.
 * Identity: warm paper garden. Light warm paper ground #FFF8EC,
 * deep forest green #1E5631, marigold #E9A426. Display face Poppins
 * (700/800) via @expo-google-fonts/poppins. Deliberately unlike
 * SleepTide (dark indigo, Playfair serif, flat bottom tab bar, night
 * timeline) and WaterWise (teal, Outfit): FocusGarden uses a TOP
 * segmented control (Focus, Tasks, Garden, Coach), no bottom tab
 * bar, a large circular timer dial at the centre of home, and a
 * sprout growing refresh motif.
 */
export const palette = {
  ground: '#FFF8EC', groundDeep: '#F7ECD4',
  paper: '#FFFDF7', surface: '#FFFFFF', surfaceSoft: '#F3EAD3',
  forest: '#1E5631', forestDeep: '#144023', forestSoft: '#DDEEDD',
  marigold: '#E9A426', marigoldDeep: '#C9860F', marigoldSoft: '#FBEED3',
  cream: '#FFF8EC', creamSoft: '#F3EAD3',
  ink: '#22301F', inkSoft: '#5A6B57', inkLight: '#93A18E',
  ok: '#1E5631', okSoft: '#DDEEDD', warn: '#C9860F', warnSoft: '#FBEED3',
  error: '#B3402E', errorSoft: '#F9E0D8', success: '#1E5631', successSoft: '#DDEEDD',
  body: '#4C5A49', muted: '#D8CCAC', line: 'rgba(30, 86, 49, 0.16)',
  glass: 'rgba(255, 253, 247, 0.78)', glassStrong: 'rgba(255, 253, 247, 0.95)',
  sheet: 'rgba(255, 253, 247, 0.98)', aurora: ['#FFF8EC', '#FBEED3', '#DDEEDD'] as const,
  teal: '#1E5631', tealDeep: '#FFF8EC', tealSoft: '#DDEEDD',
  aqua: '#1E5631', aquaDeep: '#144023', aquaSoft: '#DDEEDD',
  mist: '#F3EAD3', mistCard: '#FFFDF7', plum: '#1E5631', plumDeep: '#144023', plumSoft: '#DDEEDD',
  peach: '#E9A426', peachDeep: '#C9860F', peachSoft: '#FBEED3',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 12, md: 18, card: 28, sheet: 36, pill: 999, input: 22 } as const;
export const font = { display: 'Poppins_700Bold', displayHeavy: 'Poppins_800ExtraBold', bold: 'Poppins_700Bold' } as const;
export const type = {
  display: { fontFamily: font.displayHeavy, fontSize: 36, lineHeight: 42, letterSpacing: 0.2 },
  displayWide: { fontFamily: font.displayHeavy, fontSize: 50, lineHeight: 56, letterSpacing: 0.2 },
  title: { fontFamily: font.display, fontSize: 24, lineHeight: 30, letterSpacing: 0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.1 },
} as const;
export const shadows = {
  card: { shadowColor: '#7A5A14', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.14, shadowRadius: 24, elevation: 6 },
  glow: { shadowColor: '#E9A426', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#7A5A14', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; display: typeof type.display | typeof type.displayWide; }
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 1, twoPane: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 620, pad: 24, columns: 2, twoPane: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 980, pad: 30, columns: 2, twoPane: true, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1080, pad: 36, columns: 3, twoPane: true, display: type.displayWide };
}
