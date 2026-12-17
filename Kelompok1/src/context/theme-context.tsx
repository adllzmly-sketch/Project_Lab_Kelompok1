import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { Appearance, Platform, useColorScheme } from 'react-native';
import { supabase } from '@/lib/supabase';

type ThemeMode = 'light' | 'dark';
type ThemeContextValue = { colorScheme: ThemeMode; setColorScheme: (mode: ThemeMode) => Promise<void> };

const THEME_KEY = 'themeMode';
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemePreferenceProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [colorScheme, setColorSchemeState] = useState<ThemeMode>(systemScheme === 'dark' ? 'dark' : 'light');

  useEffect(() => {
    let active = true;
    supabase
      .from('preferences')
      .select('value')
      .eq('key', THEME_KEY)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          console.error('Gagal membaca tema dari Supabase:', error);
          return;
        }
        if (data?.value === 'light' || data?.value === 'dark') {
          setColorSchemeState(data.value);
          if (Platform.OS !== 'web') Appearance.setColorScheme(data.value);
        }
      });
    return () => { active = false; };
  }, []);

  const setColorScheme = async (mode: ThemeMode) => {
    setColorSchemeState(mode);
    if (Platform.OS !== 'web') Appearance.setColorScheme(mode);
    const { error } = await supabase
      .from('preferences')
      .upsert({ key: THEME_KEY, value: mode }, { onConflict: 'key' });
    if (error) {
      console.error('Gagal menyimpan tema ke Supabase:', error);
    }
  };

  const value = useMemo(() => ({ colorScheme, setColorScheme }), [colorScheme]); // eslint-disable-line react-hooks/exhaustive-deps
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useAppTheme harus digunakan di dalam ThemePreferenceProvider.');
  return context;
}
