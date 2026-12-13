import { useEffect, useState } from 'react';

const KEY = 'sentimap-theme';

const readTheme = () => {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
};

/** Görünüm tercihi: 'system' sistem ayarını izler, 'light' / 'dark' sabitler. */
export const useTheme = () => {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') delete root.dataset.theme;
    else root.dataset.theme = theme;
    try {
      if (theme === 'system') localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, theme);
    } catch {
      /* gizli pencere vb. — tercih yalnızca bu oturumda geçerli */
    }
  }, [theme]);

  return [theme, setTheme];
};
