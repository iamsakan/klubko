// =====================================================================================
// Klubko – tema (barve, razmiki, zaobljenosti, pisava)
// Vrednosti so natanko prevzete iz referenčne aplikacije (klubko-ai, src/ui/tokens.ts).
// Aplikacija ima ENO temo: TEMNO (barve iz `darkColors` reference) – temno zelena kot
// trava ponoči, limetin poudarek. Svetle teme in preklapljanja ni.
//
// Pravilo: v komponentah in zaslonih NE pišemo barv in številk "na roko" (npr. '#143327', 16),
// ampak vedno colors.surface, spacing.lg ... Tako ostane aplikacija enotna.
// =====================================================================================

// Osnovna paleta (imena po odtenku). Neposredno jo uporablja samo spodnji objekt `colors`.
const palette = {
  pine950: '#06140F',
  pine900: '#0B1F18',
  pine850: '#10291F',
  pine800: '#143327',
  pine400: '#2FBF7F',
  pine300: '#7FDDB0',
  lime400: '#C8F04B',
  coral300: '#F59A9C',
  amber500: '#F5A524',
  amber300: '#FFD27A',
  sky300: '#8FB2F5',
};

// Barve po NAMENU – te uporabljamo v kodi.
export const colors = {
  background: palette.pine950, // ozadje zaslona (skoraj črno-zelena)
  surface: palette.pine900, // kartice, polja
  surfaceAlt: palette.pine850, // pritisnjena vrstica, onemogočeno polje
  surfaceRaised: palette.pine800, // dvignjeni elementi (npr. izbira kluba v meniju)
  border: '#1F3A2F', // obroba kartic
  borderStrong: '#2C4D3F', // obroba polj in sekundarnih gumbov

  text: '#EEF4EF',
  textMuted: '#A9BCB2', // podnaslovi, oznake polj
  textSubtle: '#8DA299', // namigi, ikone v poljih

  primary: palette.pine400, // glavni gumb, povezave (svetlo zelena)
  primaryPressed: palette.pine300,
  onPrimary: palette.pine950, // besedilo na primary (temno)
  primarySoft: '#173F30', // ozadje ikon v seznamih
  onPrimarySoft: palette.pine300,

  accent: palette.lime400, // limeta: logotip, aktivna postavka menija
  onAccent: palette.pine900,

  danger: '#FF6B6E',
  onDanger: palette.pine950,
  dangerSoft: '#3A1718',
  onDangerSoft: palette.coral300,
  warning: palette.amber500,
  warningSoft: '#3A2C0E',
  onWarningSoft: palette.amber300,
  success: palette.pine400,
  successSoft: '#173F30',
  onSuccessSoft: palette.pine300,
  info: '#6E9BF2',
  infoSoft: '#16264A',
  onInfoSoft: palette.sky300,
  neutralSoft: palette.pine850,
  onNeutralSoft: '#C9D6CF',

  hero: palette.pine800, // temno zeleni paneli (levi panel prijave, stranski meni)
  onHero: '#EEF4EF',
  heroMuted: palette.pine300,
  skeleton: palette.pine800, // pravokotniki med nalaganjem
  overlay: 'rgba(0, 0, 0, 0.65)', // zatemnitev za pogovornim oknom
};

// Razmiki (padding, margin, gap) v točkah.
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
};

// Zaobljenost robov.
export const radii = {
  sm: 8,
  md: 12, // gumbi, polja
  lg: 16, // kartice
  xl: 22, // pogovorna okna
  pill: 999, // popolnoma okroglo
};

// Pisava: referenca uporablja SISTEMSKO pisavo (iOS: San Francisco, Android: Roboto,
// web: pisava sistema), zato fontFamily ne nastavljamo. Videz določajo velikost in debelina.
export const typography = {
  display: { fontSize: 32, lineHeight: 38, fontWeight: '800', letterSpacing: -0.8 },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '800', letterSpacing: -0.4 },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: '700', letterSpacing: -0.2 },
  subheading: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  label: { fontSize: 14, lineHeight: 18, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  overline: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
} as const;

export type TextVariant = keyof typeof typography;

// Najmanjša velikost za dotik (Apple: 44 pt) – gumbi in vrstice niso nikoli manjši.
export const MIN_TOUCH = 44;

// Nad to širino (web, tablica) je meni na levi strani; pod njo so zavihki spodaj.
export const WIDE_BREAKPOINT = 900;

// Največja širina vsebine na širokem zaslonu (da vrstice niso predolge).
export const CONTENT_MAX_WIDTH = 920;
