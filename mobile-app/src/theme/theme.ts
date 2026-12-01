export interface AppTheme {
  dark: boolean;
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  accent: string;
  success: string;
  warning: string;
  danger: string;
  purple: string;
}

export const LIGHT_THEME: AppTheme = {
  dark: false,
  bg: '#F4F7FB',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF4FA',
  border: '#E2E8F0',
  text: '#0F172A',
  textMuted: '#64748B',
  primary: '#0B82F5',
  primarySoft: '#E6F3FF',
  accent: '#06B6D4',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  purple: '#7C3AED',
};

export const DARK_THEME: AppTheme = {
  dark: true,
  bg: '#090E1A',
  surface: '#111827',
  surfaceAlt: '#1E293B',
  border: '#273449',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  primary: '#38A3FF',
  primarySoft: '#0F2A47',
  accent: '#22D3EE',
  success: '#34D399',
  warning: '#FBBF24',
  danger: '#F87171',
  purple: '#A78BFA',
};
