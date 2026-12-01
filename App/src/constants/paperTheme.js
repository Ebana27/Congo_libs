import { configureFonts, MD3LightTheme } from 'react-native-paper';
import { colors, fonts } from './themes';

const regular = { fontFamily: fonts.poppinsRegular, fontWeight: '400' };
const medium = { fontFamily: fonts.poppinsMedium, fontWeight: '400' };
const semiBold = { fontFamily: fonts.poppinsSemiBold, fontWeight: '400' };
const bold = { fontFamily: fonts.poppinsBold, fontWeight: '400' };

const fontConfig = {
  default: regular,
  displayLarge: bold,
  displayMedium: bold,
  displaySmall: bold,
  headlineLarge: bold,
  headlineMedium: semiBold,
  headlineSmall: semiBold,
  titleLarge: semiBold,
  titleMedium: medium,
  titleSmall: medium,
  bodyLarge: regular,
  bodyMedium: regular,
  bodySmall: regular,
  labelLarge: medium,
  labelMedium: medium,
  labelSmall: medium,
};

export const paperTheme = {
  ...MD3LightTheme,
  roundness: 4,
  fonts: configureFonts({ config: fontConfig }),
  colors: {
    ...MD3LightTheme.colors,
    primary: colors.primary,
    onPrimary: colors.surface,
    primaryContainer: colors.primaryLight,
    onPrimaryContainer: colors.primaryDark,
    secondary: '#79984A',
    onSecondary: colors.surface,
    secondaryContainer: '#E9EFD9',
    onSecondaryContainer: '#34451D',
    tertiary: '#567E9A',
    onTertiary: colors.surface,
    background: colors.background,
    onBackground: colors.text,
    surface: colors.surface,
    onSurface: colors.text,
    surfaceVariant: '#EDF1ED',
    onSurfaceVariant: colors.textSecondary,
    outline: colors.border,
    outlineVariant: '#E8ECE8',
    error: colors.danger,
    onError: colors.surface,
  },
};
