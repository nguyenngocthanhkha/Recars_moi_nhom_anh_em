import { useLayoutEffect, useState } from 'react';

export default function useTheme() {
  const [theme, setTheme] = useState(() =>
    localStorage.getItem('recars-theme') === 'dark' ? 'dark' : 'light',
  );

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('recars-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'));

  return { theme, toggleTheme };
}
