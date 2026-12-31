/**
 * Student-friendly, colourful design system and theme tokens.
 * Designed for use across React, React Native / Expo, or web projects.
 */
import { Platform } from 'react-native';

export const colors = {
  // Brand & Primary Palette
  primary: '#5B5FEF',        // Vibrant Indigo
  primaryLight: '#8185FF',
  primaryDark: '#3E42C7',
  primarySoft: '#EEF0FF',

  // Secondary & Playful Accents
  secondary: '#FF6B6B',      // Energetic Coral
  secondaryLight: '#FF9494',
  secondaryDark: '#E04848',
  secondarySoft: '#FFF0F0',

  accent: '#FFB800',         // Sunny Amber / Gold
  accentLight: '#FFD14D',
  accentDark: '#D99B00',
  accentSoft: '#FFF8E1',

  teal: '#14B8A6',           // Fresh Mint Teal
  tealSoft: '#E6FAF7',

  purple: '#9B5DE5',         // Creative Violet
  purpleSoft: '#F5EEFF',

  sky: '#38BDF8',            // Bright Sky Blue
  skySoft: '#EBF8FF',

  // Semantic Status Colors
  success: '#10B981',
  successSoft: '#E7F9F2',
  warning: '#F59E0B',
  warningSoft: '#FEF6E6',
  error: '#EF4444',
  errorSoft: '#FEECEC',
  info: '#3B82F6',
  infoSoft: '#EBF3FE',

  // Neutrals & Surfaces
  background: '#F8FAFF',     // Soft airy off-white
  surface: '#FFFFFF',
  surfaceAlt: '#F1F5F9',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',

  // Text
  textPrimary: '#1E293B',    // Deep Slate
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  textInverse: '#FFFFFF',

  // Subject / Category Tag Colors
  categories: {
    algebra: '#5B5FEF',
    geometry: '#14B8A6',
    calculus: '#9B5DE5',
    statistics: '#FFB800',
    arithmetic: '#FF6B6B',
  },
};

export const gradients = {
  primary: ['#5B5FEF', '#8185FF'],
  sunset: ['#FF6B6B', '#FFB800'],
  ocean: ['#38BDF8', '#14B8A6'],
  creative: ['#9B5DE5', '#5B5FEF'],
  mint: ['#10B981', '#14B8A6'],
};

export const fonts = {
  family: {
    heading: Platform.select({
      ios: 'System',
      android: 'sans-serif',
      default: 'system-ui',
    }),
    body: Platform.select({
      ios: 'System',
      android: 'sans-serif',
      default: 'system-ui',
    }),
    mono: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      default: 'ui-monospace',
    }),
  },
  size: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    '2xl': 26,
    '3xl': 32,
    '4xl': 40,
  },
  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.65,
  },
  letterSpacing: {
    tight: -0.5,
    normal: 0,
    wide: 0.4,
  },
};

export const typography = {
  h1: {
    fontFamily: fonts.family.heading,
    fontSize: fonts.size['3xl'],
    fontWeight: fonts.weight.extrabold,
    lineHeight: fonts.size['3xl'] * fonts.lineHeight.tight,
    letterSpacing: fonts.letterSpacing.tight,
    color: colors.textPrimary,
  },
  h2: {
    fontFamily: fonts.family.heading,
    fontSize: fonts.size['2xl'],
    fontWeight: fonts.weight.bold,
    lineHeight: fonts.size['2xl'] * fonts.lineHeight.tight,
    letterSpacing: fonts.letterSpacing.tight,
    color: colors.textPrimary,
  },
  h3: {
    fontFamily: fonts.family.heading,
    fontSize: fonts.size.xl,
    fontWeight: fonts.weight.bold,
    lineHeight: fonts.size.xl * fonts.lineHeight.tight,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.family.body,
    fontSize: fonts.size.lg,
    fontWeight: fonts.weight.medium,
    lineHeight: fonts.size.lg * fonts.lineHeight.normal,
    color: colors.textSecondary,
  },
  body: {
    fontFamily: fonts.family.body,
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.regular,
    lineHeight: fonts.size.md * fonts.lineHeight.normal,
    color: colors.textPrimary,
  },
  bodySmall: {
    fontFamily: fonts.family.body,
    fontSize: fonts.size.sm,
    fontWeight: fonts.weight.regular,
    lineHeight: fonts.size.sm * fonts.lineHeight.normal,
    color: colors.textSecondary,
  },
  caption: {
    fontFamily: fonts.family.body,
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.medium,
    lineHeight: fonts.size.xs * fonts.lineHeight.normal,
    color: colors.textMuted,
  },
  label: {
    fontFamily: fonts.family.heading,
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.bold,
    letterSpacing: fonts.letterSpacing.wide,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  button: {
    fontFamily: fonts.family.heading,
    fontSize: fonts.size.md,
    fontWeight: fonts.weight.bold,
    letterSpacing: 0.2,
  },
  math: {
    fontFamily: fonts.family.mono,
    fontSize: fonts.size.lg,
    fontWeight: fonts.weight.semibold,
    color: colors.primaryDark,
  },
};

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 40,
  '3xl': 56,

  // Layout presets
  screenPadding: 20,
  sectionGap: 24,
  cardPadding: 18,
  itemGap: 12,
};

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
  full: 9999,
};

export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
    boxShadow: 'none',
  },
  sm: {
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    boxShadow: '0 2px 8px rgba(30, 41, 59, 0.06)',
  },
  md: {
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.09,
    shadowRadius: 14,
    elevation: 4,
    boxShadow: '0 6px 18px rgba(30, 41, 59, 0.08)',
  },
  lg: {
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
    boxShadow: '0 12px 28px rgba(30, 41, 59, 0.12)',
  },
  primaryGlow: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 6,
    boxShadow: '0 6px 18px rgba(91, 95, 239, 0.28)',
  },
  accentGlow: {
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 6,
    boxShadow: '0 6px 18px rgba(255, 184, 0, 0.28)',
  },
};

const buttonBase = {
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: radius.md,
  gap: spacing.sm,
  cursor: 'pointer',
};

export const buttons = {
  sizes: {
    sm: {
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      minHeight: 38,
      borderRadius: radius.sm,
    },
    md: {
      paddingVertical: 12,
      paddingHorizontal: spacing.lg,
      minHeight: 48,
      borderRadius: radius.md,
    },
    lg: {
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
      minHeight: 56,
      borderRadius: radius.lg,
    },
  },
  variants: {
    primary: {
      ...buttonBase,
      backgroundColor: colors.primary,
      borderWidth: 0,
      ...shadows.primaryGlow,
      textColor: colors.textInverse,
    },
    secondary: {
      ...buttonBase,
      backgroundColor: colors.secondary,
      borderWidth: 0,
      ...shadows.sm,
      textColor: colors.textInverse,
    },
    accent: {
      ...buttonBase,
      backgroundColor: colors.accent,
      borderWidth: 0,
      ...shadows.accentGlow,
      textColor: colors.textPrimary,
    },
    teal: {
      ...buttonBase,
      backgroundColor: colors.teal,
      borderWidth: 0,
      ...shadows.sm,
      textColor: colors.textInverse,
    },
    outline: {
      ...buttonBase,
      backgroundColor: 'transparent',
      borderWidth: 2,
      borderColor: colors.primary,
      textColor: colors.primary,
    },
    soft: {
      ...buttonBase,
      backgroundColor: colors.primarySoft,
      borderWidth: 0,
      textColor: colors.primaryDark,
    },
    ghost: {
      ...buttonBase,
      backgroundColor: 'transparent',
      borderWidth: 0,
      textColor: colors.textSecondary,
    },
    success: {
      ...buttonBase,
      backgroundColor: colors.success,
      borderWidth: 0,
      ...shadows.sm,
      textColor: colors.textInverse,
    },
    danger: {
      ...buttonBase,
      backgroundColor: colors.error,
      borderWidth: 0,
      ...shadows.sm,
      textColor: colors.textInverse,
    },
  },
  disabled: {
    opacity: 0.5,
  },
  pill: {
    borderRadius: radius.pill,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
};

const cardBase = {
  backgroundColor: colors.surface,
  borderRadius: radius.lg,
  padding: spacing.cardPadding,
};

export const cards = {
  default: {
    ...cardBase,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },
  elevated: {
    ...cardBase,
    borderWidth: 0,
    ...shadows.md,
  },
  outlined: {
    ...cardBase,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    ...shadows.none,
  },
  highlight: {
    ...cardBase,
    backgroundColor: colors.primarySoft,
    borderWidth: 2,
    borderColor: colors.primaryLight,
    ...shadows.sm,
  },
  tinted: {
    indigo: {
      ...cardBase,
      backgroundColor: colors.primarySoft,
      borderWidth: 1,
      borderColor: '#D6D9FF',
    },
    coral: {
      ...cardBase,
      backgroundColor: colors.secondarySoft,
      borderWidth: 1,
      borderColor: '#FFD6D6',
    },
    amber: {
      ...cardBase,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: '#FFE8A3',
    },
    teal: {
      ...cardBase,
      backgroundColor: colors.tealSoft,
      borderWidth: 1,
      borderColor: '#B8F2EA',
    },
    purple: {
      ...cardBase,
      backgroundColor: colors.purpleSoft,
      borderWidth: 1,
      borderColor: '#E3CCFF',
    },
  },
};

export const commonStyles = {
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.screenPadding,
  },
  screenContent: {
    width: '100%',
    maxWidth: 920,
    alignSelf: 'center',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  section: {
    marginBottom: spacing.sectionGap,
  },
  badge: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontFamily: fonts.family.heading,
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.bold,
    color: colors.primaryDark,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.family.body,
    fontSize: fonts.size.md,
    color: colors.textPrimary,
  },
  inputFocused: {
    borderColor: colors.primary,
    ...shadows.sm,
  },
  inputError: {
    borderColor: colors.error,
    backgroundColor: colors.errorSoft,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  progressTrack: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
};

const theme = {
  colors,
  gradients,
  fonts,
  typography,
  spacing,
  radius,
  shadows,
  buttons,
  cards,
  commonStyles,
};

export default theme;
