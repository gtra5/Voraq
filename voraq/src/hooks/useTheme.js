import { useThemeStore } from '../stores/themeStore';

export const useTheme = () => {
  const { theme, setTheme, toggleTheme } = useThemeStore();
  
  return {
    theme,
    setTheme,
    toggleTheme,
  };
};