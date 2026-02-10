import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  const handleToggle = () => {
    console.log('Theme toggle clicked, current theme:', theme);
    toggleTheme();
  };

  return (
    <button
      onClick={handleToggle}
      className={`p-2 rounded-lg backdrop-blur-sm border transition-all duration-200 group ${
        theme === 'dark'
          ? 'bg-gray-800/80 border-gray-600 hover:bg-gray-700'
          : 'bg-white/80 border-gray-300 hover:bg-white'
      }`}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? (
        <Moon className={`w-5 h-5 transition-colors ${
          theme === 'dark' ? 'text-gray-400 group-hover:text-blue-400' : 'text-gray-600 group-hover:text-blue-600'
        }`} />
      ) : (
        <Sun className={`w-5 h-5 transition-colors ${
          theme === 'dark' ? 'text-gray-400 group-hover:text-yellow-400' : 'text-gray-600 group-hover:text-yellow-600'
        }`} />
      )}
    </button>
  );
};

export default ThemeToggle;