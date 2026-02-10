import React, { forwardRef, useEffect, useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { optimizeForGlass, cleanupOptimizations } from '../utils/hardwareAcceleration';
import { memoryManager } from '../utils/memoryManager';

export interface GlassPanelProps {
  /** Child elements to render inside the glass panel */
  children: React.ReactNode;
  /** Glass panel variant */
  variant?: 'card' | 'modal' | 'sidebar' | 'navbar' | 'tooltip' | 'custom';
  /** Blur intensity (0-20) */
  blurIntensity?: number;
  /** Background opacity (0-1) */
  backgroundOpacity?: number;
  /** Border opacity (0-1) */
  borderOpacity?: number;
  /** Enable gradient background */
  enableGradient?: boolean;
  /** Custom gradient colors */
  gradientColors?: string[];
  /** Enable animated transitions */
  enableAnimations?: boolean;
  /** Animation duration in milliseconds */
  animationDuration?: number;
  /** Enable hover effects */
  enableHover?: boolean;
  /** Hover blur intensity */
  hoverBlurIntensity?: number;
  /** Hover background opacity */
  hoverBackgroundOpacity?: number;
  /** Z-index value */
  zIndex?: number;
  /** Enable shadow effects */
  enableShadow?: boolean;
  /** Shadow intensity (0-1) */
  shadowIntensity?: number;
  /** Custom CSS class */
  className?: string;
  /** Custom styles */
  style?: React.CSSProperties;
  /** Click handler */
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
  /** Mouse enter handler */
  onMouseEnter?: (event: React.MouseEvent<HTMLDivElement>) => void;
  /** Mouse leave handler */
  onMouseLeave?: (event: React.MouseEvent<HTMLDivElement>) => void;
}

export interface GlassPanelRef {
  /** Get the DOM element */
  getElement: () => HTMLDivElement | null;
  /** Update glass properties */
  updateGlassProperties: (properties: Partial<GlassPanelProps>) => void;
  /** Trigger hover effect programmatically */
  triggerHover: (isHovering: boolean) => void;
}

export const GlassPanel = forwardRef<GlassPanelRef, GlassPanelProps>(({
  children,
  variant = 'card',
  blurIntensity = 10,
  backgroundOpacity = 0.1,
  borderOpacity = 0.2,
  enableGradient = true,
  gradientColors,
  enableAnimations = true,
  animationDuration = 300,
  enableHover = true,
  hoverBlurIntensity,
  hoverBackgroundOpacity,
  zIndex = 1,
  enableShadow = true,
  shadowIntensity = 0.1,
  className = '',
  style = {},
  onClick,
  onMouseEnter,
  onMouseLeave
}, ref) => {
  const { theme } = useTheme();
  const [isHovering, setIsHovering] = useState(false);
  const [elementRef, setElementRef] = useState<HTMLDivElement | null>(null);
  const [cleanupTaskId, setCleanupTaskId] = useState<string | null>(null);
  const [hardwareOptimized, setHardwareOptimized] = useState(false);

  // Check for reduced motion preference
  const shouldReduceMotion = () => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  };

  // Apply hardware acceleration when element is set
  useEffect(() => {
    if (elementRef && !hardwareOptimized) {
      const result = optimizeForGlass(elementRef);
      setHardwareOptimized(result.applied.length > 0);
      
      // Register cleanup task
      const taskId = memoryManager.createGlassComponentCleanup(elementRef);
      setCleanupTaskId(taskId);
    }
  }, [elementRef, hardwareOptimized]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (elementRef && hardwareOptimized) {
        cleanupOptimizations(elementRef);
      }
      
      if (cleanupTaskId) {
        memoryManager.unregisterCleanupTask(cleanupTaskId);
      }
    };
  }, [elementRef, hardwareOptimized, cleanupTaskId]);

  // Get variant-specific properties
  const getVariantProperties = () => {
    const baseProperties = {
      borderRadius: '12px',
      padding: '16px',
      minHeight: 'auto',
      maxWidth: 'none',
      position: 'relative' as const
    };

    switch (variant) {
      case 'card':
        return {
          ...baseProperties,
          borderRadius: '16px',
          padding: '24px',
          minHeight: '120px'
        };
      case 'modal':
        return {
          ...baseProperties,
          borderRadius: '20px',
          padding: '32px',
          minHeight: '200px',
          maxWidth: '90vw',
          position: 'fixed' as const
        };
      case 'sidebar':
        return {
          ...baseProperties,
          borderRadius: '0 16px 16px 0',
          padding: '24px 16px',
          minHeight: '100vh',
          maxWidth: '320px'
        };
      case 'navbar':
        return {
          ...baseProperties,
          borderRadius: '0 0 16px 16px',
          padding: '16px 24px',
          minHeight: '64px',
          width: '100%'
        };
      case 'tooltip':
        return {
          ...baseProperties,
          borderRadius: '8px',
          padding: '8px 12px',
          minHeight: 'auto',
          fontSize: '14px'
        };
      case 'custom':
      default:
        return baseProperties;
    }
  };

  // Get theme-specific colors
  const getThemeColors = () => {
    if (gradientColors && gradientColors.length > 0) {
      return gradientColors;
    }

    if (theme === 'dark') {
      return [
        'rgba(255, 255, 255, 0.05)',
        'rgba(255, 255, 255, 0.02)',
        'rgba(59, 130, 246, 0.05)'
      ];
    } else {
      return [
        'rgba(255, 255, 255, 0.8)',
        'rgba(255, 255, 255, 0.4)',
        'rgba(59, 130, 246, 0.1)'
      ];
    }
  };

  // Get border colors
  const getBorderColors = () => {
    if (theme === 'dark') {
      return `rgba(255, 255, 255, ${borderOpacity})`;
    } else {
      return `rgba(255, 255, 255, ${borderOpacity * 1.5})`;
    }
  };

  // Get shadow properties
  const getShadowProperties = () => {
    if (!enableShadow) return 'none';

    const intensity = shadowIntensity;
    if (theme === 'dark') {
      return `
        0 8px 32px rgba(0, 0, 0, ${intensity * 0.8}),
        0 4px 16px rgba(0, 0, 0, ${intensity * 0.6}),
        inset 0 1px 0 rgba(255, 255, 255, ${intensity * 0.1})
      `;
    } else {
      return `
        0 8px 32px rgba(0, 0, 0, ${intensity * 0.15}),
        0 4px 16px rgba(0, 0, 0, ${intensity * 0.1}),
        inset 0 1px 0 rgba(255, 255, 255, ${intensity * 0.8})
      `;
    }
  };

  // Generate dynamic styles
  const getDynamicStyles = (): React.CSSProperties => {
    const variantProps = getVariantProperties();
    const colors = getThemeColors();
    const currentBlur = isHovering && hoverBlurIntensity !== undefined 
      ? hoverBlurIntensity 
      : blurIntensity;
    const currentOpacity = isHovering && hoverBackgroundOpacity !== undefined 
      ? hoverBackgroundOpacity 
      : backgroundOpacity;

    let background = '';
    if (enableGradient && colors.length > 1) {
      background = `linear-gradient(135deg, ${colors.join(', ')})`;
    } else {
      background = colors[0] || `rgba(255, 255, 255, ${currentOpacity})`;
    }

    // Adjust background opacity
    if (enableGradient && colors.length > 1) {
      const adjustedColors = colors.map(color => {
        // Extract rgba values and adjust alpha
        const match = color.match(/rgba?\(([^)]+)\)/);
        if (match) {
          const values = match[1].split(',').map(v => v.trim());
          if (values.length >= 3) {
            const alpha = values.length === 4 ? parseFloat(values[3]) : 1;
            const adjustedAlpha = alpha * currentOpacity / backgroundOpacity;
            return `rgba(${values[0]}, ${values[1]}, ${values[2]}, ${adjustedAlpha})`;
          }
        }
        return color;
      });
      background = `linear-gradient(135deg, ${adjustedColors.join(', ')})`;
    }

    return {
      ...variantProps,
      background,
      backdropFilter: `blur(${currentBlur}px) saturate(1.2)`,
      WebkitBackdropFilter: `blur(${currentBlur}px) saturate(1.2)`,
      border: `1px solid ${getBorderColors()}`,
      boxShadow: getShadowProperties(),
      zIndex,
      transition: enableAnimations && !shouldReduceMotion() 
        ? `all ${animationDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)` 
        : 'none',
      willChange: enableAnimations && !shouldReduceMotion() ? 'backdrop-filter, background, transform' : 'auto',
      ...style
    };
  };

  // Handle mouse events
  const handleMouseEnter = (event: React.MouseEvent<HTMLDivElement>) => {
    if (enableHover) {
      setIsHovering(true);
    }
    onMouseEnter?.(event);
  };

  const handleMouseLeave = (event: React.MouseEvent<HTMLDivElement>) => {
    if (enableHover) {
      setIsHovering(false);
    }
    onMouseLeave?.(event);
  };

  // Expose methods via ref
  React.useImperativeHandle(ref, () => ({
    getElement: () => elementRef,
    updateGlassProperties: (properties: Partial<GlassPanelProps>) => {
      // This would trigger a re-render with new properties
      // In a real implementation, you might want to use state for this
      console.log('Updating glass properties:', properties);
    },
    triggerHover: (hovering: boolean) => {
      setIsHovering(hovering);
    }
  }), [elementRef]);

  // Check browser support for backdrop-filter
  const supportsBackdropFilter = () => {
    if (typeof window === 'undefined') return false;
    
    const testElement = document.createElement('div');
    testElement.style.backdropFilter = 'blur(1px)';
    return testElement.style.backdropFilter !== '';
  };

  // Fallback styles for browsers without backdrop-filter support
  const getFallbackStyles = (): React.CSSProperties => {
    if (supportsBackdropFilter()) return {};

    const colors = getThemeColors();
    return {
      background: colors[0] || `rgba(255, 255, 255, ${backgroundOpacity * 2})`,
      backdropFilter: 'none',
      WebkitBackdropFilter: 'none'
    };
  };

  const finalStyles = {
    ...getDynamicStyles(),
    ...getFallbackStyles()
  };

  return (
    <div
      ref={setElementRef}
      className={`glass-panel glass-panel--${variant} ${className}`}
      style={finalStyles}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-variant={variant}
      data-theme={theme}
      data-hovering={isHovering}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? 'Interactive glass panel' : undefined}
    >
      {children}
    </div>
  );
});

GlassPanel.displayName = 'GlassPanel';

export default GlassPanel;