export type ThemeName = 'light' | 'dark'

export interface AppTheme {
  colorScheme: ThemeName
  pageBg: string
  text: string
  titleText: string
  mutedText: string
  cardBg: string
  cardShadow: string
  placeholderBg: string
  placeholderText: string
  inputBg: string
  inputText: string
  inputBorder: string
  buttonBg: string
  buttonText: string
  buttonBorder: string
  buttonHoverBg: string
  buttonHoverText: string
  spinnerTrack: string
  spinnerAccent: string
  errorBg: string
  errorBorder: string
  errorText: string
  retryBg: string
  retryText: string
  retryBorder: string
  retryHoverBg: string
  retryHoverText: string
  toggleTrack: string
  toggleBorder: string
  toggleThumb: string
  toggleIcon: string
  overlayBg: string
  statTrack: string
  statFill: string
}

export const themeTransition =
  'background-color 250ms linear, color 250ms linear, border-color 250ms linear, box-shadow 250ms linear'

const ACCENT = '#9bb537'
const DARK_TEXT = 'rgba(255, 255, 255, 0.3)'

export const lightTheme: AppTheme = {
  colorScheme: 'light',
  pageBg: '#f4f5f7',
  text: '#1f2933',
  titleText: 'inherit',
  mutedText: '#52606d',
  cardBg: '#fff',
  cardShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  placeholderBg: '#e4e7eb',
  placeholderText: '#7b8794',
  inputBg: '#fff',
  inputText: 'fieldtext',
  inputBorder: '#cbd2d9',
  buttonBg: '#fff',
  buttonText: 'buttontext',
  buttonBorder: '#cbd2d9',
  buttonHoverBg: '#e4e7eb',
  buttonHoverText: 'buttontext',
  spinnerTrack: '#cbd2d9',
  spinnerAccent: '#e3350d',
  errorBg: '#fdecec',
  errorBorder: '#f5a3a3',
  errorText: '#a61b1b',
  retryBg: '#fff',
  retryText: '#a61b1b',
  retryBorder: '#a61b1b',
  retryHoverBg: '#f9d4d4',
  retryHoverText: '#a61b1b',
  toggleTrack: '#7b8794',
  toggleBorder: '#7b8794',
  toggleThumb: '#3e4c59',
  toggleIcon: '#fff',
  overlayBg: 'rgba(0, 0, 0, 0.5)',
  statTrack: '#e4e7eb',
  statFill: '#e3350d',
}

export const darkTheme: AppTheme = {
  colorScheme: 'dark',
  pageBg: '#1c1c1c',
  text: DARK_TEXT,
  titleText: '#fff',
  mutedText: DARK_TEXT,
  cardBg: '#262626',
  cardShadow: `0 0 8px ${ACCENT}, 0 0 16px rgba(155, 181, 55, 0.4)`,
  placeholderBg: '#333',
  placeholderText: DARK_TEXT,
  inputBg: '#262626',
  inputText: DARK_TEXT,
  inputBorder: ACCENT,
  buttonBg: 'transparent',
  buttonText: '#fff',
  buttonBorder: ACCENT,
  buttonHoverBg: ACCENT,
  buttonHoverText: '#fff',
  spinnerTrack: '#3a3a3a',
  spinnerAccent: ACCENT,
  errorBg: '#262626',
  errorBorder: '#3a3a3a',
  errorText: DARK_TEXT,
  retryBg: 'transparent',
  retryText: '#fff',
  retryBorder: ACCENT,
  retryHoverBg: ACCENT,
  retryHoverText: '#fff',
  toggleTrack: '#262626',
  toggleBorder: ACCENT,
  toggleThumb: ACCENT,
  toggleIcon: '#fff',
  overlayBg: 'rgba(0, 0, 0, 0.7)',
  statTrack: '#3a3a3a',
  statFill: ACCENT,
}

export const themes: Record<ThemeName, AppTheme> = {
  light: lightTheme,
  dark: darkTheme,
}
