import { ReactNode, ButtonHTMLAttributes } from 'react';
import { useTheme } from '../contexts/ThemeContext';

interface TouchButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
}

const TouchButton = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  icon,
  iconPosition = 'left',
  className = '',
  disabled,
  ...props
}: TouchButtonProps) => {
  const { theme } = useTheme();

  // Size configurations optimized for touch
  const sizeClasses = {
    sm: 'px-4 py-3 text-sm min-h-[44px]',     // 44px minimum touch target
    md: 'px-6 py-4 text-base min-h-[48px]',   // 48px recommended
    lg: 'px-8 py-5 text-lg min-h-[52px]',     // 52px for primary actions
    xl: 'px-10 py-6 text-xl min-h-[56px]'     // 56px for hero CTAs
  };

  // Theme-aware styles
  const getVariantStyles = () => {
    const baseStyles = 'font-semibold rounded-xl transition-all duration-200 active:scale-95 touch-manipulation select-none';
    
    switch (variant) {
      case 'primary':
        return `${baseStyles} ${
          theme === 'dark'
            ? 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-lg hover:shadow-xl'
            : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white shadow-lg hover:shadow-xl'
        }`;
      
      case 'secondary':
        return `${baseStyles} ${
          theme === 'dark'
            ? 'bg-gray-700 hover:bg-gray-600 active:bg-gray-800 text-white border border-gray-600'
            : 'bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-gray-900 border border-gray-300'
        }`;
      
      case 'outline':
        return `${baseStyles} border-2 bg-transparent ${
          theme === 'dark'
            ? 'border-blue-500 text-blue-400 hover:bg-blue-500/10 active:bg-blue-500/20'
            : 'border-blue-600 text-blue-600 hover:bg-blue-50 active:bg-blue-100'
        }`;
      
      case 'ghost':
        return `${baseStyles} bg-transparent ${
          theme === 'dark'
            ? 'text-gray-300 hover:bg-gray-800 active:bg-gray-700'
            : 'text-gray-700 hover:bg-gray-100 active:bg-gray-200'
        }`;
      
      default:
        return baseStyles;
    }
  };

  const disabledStyles = disabled || loading 
    ? 'opacity-50 cursor-not-allowed active:scale-100' 
    : '';

  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      className={`
        ${getVariantStyles()}
        ${sizeClasses[size]}
        ${widthClass}
        ${disabledStyles}
        ${className}
        flex items-center justify-center gap-3
        focus:outline-none focus:ring-4 focus:ring-blue-500/20
        disabled:active:scale-100
      `}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      
      {!loading && icon && iconPosition === 'left' && (
        <span className="flex-shrink-0">{icon}</span>
      )}
      
      <span className="flex-1 text-center">{children}</span>
      
      {!loading && icon && iconPosition === 'right' && (
        <span className="flex-shrink-0">{icon}</span>
      )}
    </button>
  );
};

export default TouchButton;