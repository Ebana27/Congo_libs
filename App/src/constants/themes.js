export const colors = {
  primary: '#1D704B',
  primaryDark: '#15583B',
  primaryLight: '#E7F3EB',
  background: '#F5F7F4',
  surface: '#FFFFFF',
  text: '#18231D',
  textSecondary: '#65736A',
  border: '#DFE6E0',
  danger: '#B53E35',
  accent: '#C8D98B',
  arc: {
    add: '#1D704B',
    feedback: '#79984A',
    share: '#567E9A',
  },
};

export const fonts = {
  poppinsRegular: 'Poppins-Regular',
  poppinsMedium: 'Poppins-Medium',
  poppinsSemiBold: 'Poppins-SemiBold',
  poppinsBold: 'Poppins-Bold',
  inter: 'Inter',
};

export const typography = {
  title: { fontFamily: fonts.poppinsBold, fontSize: 24, lineHeight: 32, color: colors.text, includeFontPadding: false },
  subtitle: { fontFamily: fonts.poppinsSemiBold, fontSize: 18, lineHeight: 26, color: colors.text, includeFontPadding: false },
  body: { fontFamily: fonts.poppinsRegular, fontSize: 15, lineHeight: 23, color: colors.text, includeFontPadding: false },
  caption: { fontFamily: fonts.poppinsRegular, fontSize: 12, lineHeight: 18, color: colors.textSecondary, includeFontPadding: false },
  button: { fontFamily: fonts.poppinsSemiBold, fontSize: 14, color: colors.surface, includeFontPadding: false },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radii = {
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
};
