import { AnimationTheme } from '../types';

class ThemeAdapter {
  private currentTheme: 'light' | 'dark' = 'light';
  private listeners: ((theme: AnimationTheme) => void)[] = [];

  constructor() {
    // Detect initial theme from document or system preference
    this.detectInitialTheme();
    
    // Listen for theme changes
    this.setupThemeListener();
  }

  private detectInitialTheme() {
    if (typeof window !== 'undefined' && window.matchMedia) {
      // Check if theme is set in document
      const htmlElement = document.documentElement;
      if (htmlElement.classList.contains('dark')) {
        this.currentTheme = 'dark';
      } else if (htmlElement.classList.contains('light')) {
        this.currentTheme = 'light';
      } else {
        // Fall back to system preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        this.currentTheme = prefersDark ? 'dark' : 'light';
      }
    }
  }

  private setupThemeListener() {
    if (typeof window !== 'undefined' && window.matchMedia && typeof document !== 'undefined') {
      // Watch for class changes on document element
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
            const htmlElement = document.documentElement;
            const newTheme = htmlElement.classList.contains('dark') ? 'dark' : 'light';
            
            if (newTheme !== this.currentTheme) {
              this.currentTheme = newTheme;
              this.notifyListeners();
            }
          }
        });
      });

      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class']
      });

      // Also listen for system preference changes
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        // Only update if no explicit theme is set
        const htmlElement = document.documentElement;
        if (!htmlElement.classList.contains('dark') && !htmlElement.classList.contains('light')) {
          this.currentTheme = e.matches ? 'dark' : 'light';
          this.notifyListeners();
        }
      });
    }
  }

  getCurrentTheme(): 'light' | 'dark' {
    return this.currentTheme;
  }

  getAnimationTheme(): AnimationTheme {
    return this.currentTheme === 'dark' ? this.getDarkTheme() : this.getLightTheme();
  }

  private getLightTheme(): AnimationTheme {
    return {
      colors: {
        primary: 'rgb(0, 98, 204)',        // --color-primary
        secondary: '#6366f1',
        accent: 'rgb(230, 240, 255)',      // --color-accent
        particles: [
          'rgb(0, 98, 204)',               // --color-primary
          '#6366f1',
          '#8b5cf6',
          '#06b6d4',
          '#10b981',
          '#f59e0b'
        ],
        gradients: [
          {
            id: 'primary-gradient',
            colors: ['rgb(0, 98, 204)', '#6366f1'],
            direction: 45,
            type: 'linear'
          },
          {
            id: 'accent-gradient',
            colors: ['#8b5cf6', '#06b6d4'],
            direction: 135,
            type: 'linear'
          },
          {
            id: 'warm-gradient',
            colors: ['#f59e0b', '#ef4444'],
            direction: 90,
            type: 'linear'
          },
          {
            id: 'radial-glow',
            colors: ['rgba(0, 98, 204, 0.3)', 'rgba(0, 98, 204, 0)'],
            direction: 0,
            type: 'radial'
          }
        ]
      },
      effects: {
        blur: 10,
        opacity: 0.8,
        glow: 0.3
      },
      timing: {
        fast: 150,
        normal: 300,
        slow: 600
      }
    };
  }

  private getDarkTheme(): AnimationTheme {
    return {
      colors: {
        primary: 'rgb(59, 130, 246)',      // --color-primary (dark)
        secondary: '#8b5cf6',
        accent: 'rgb(30, 58, 138)',        // --color-accent (dark)
        particles: [
          'rgb(59, 130, 246)',             // --color-primary (dark)
          '#8b5cf6',
          '#06b6d4',
          '#10b981',
          '#f59e0b',
          '#ef4444'
        ],
        gradients: [
          {
            id: 'primary-gradient',
            colors: ['rgb(59, 130, 246)', '#8b5cf6'],
            direction: 45,
            type: 'linear'
          },
          {
            id: 'accent-gradient',
            colors: ['#06b6d4', '#10b981'],
            direction: 135,
            type: 'linear'
          },
          {
            id: 'warm-gradient',
            colors: ['#f59e0b', '#ef4444'],
            direction: 90,
            type: 'linear'
          },
          {
            id: 'radial-glow',
            colors: ['rgba(59, 130, 246, 0.4)', 'rgba(59, 130, 246, 0)'],
            direction: 0,
            type: 'radial'
          }
        ]
      },
      effects: {
        blur: 12,
        opacity: 0.9,
        glow: 0.5
      },
      timing: {
        fast: 150,
        normal: 300,
        slow: 600
      }
    };
  }

  // Subscribe to theme changes
  onThemeChange(callback: (theme: AnimationTheme) => void) {
    this.listeners.push(callback);
    // Call immediately with current theme
    callback(this.getAnimationTheme());
    
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  private notifyListeners() {
    const theme = this.getAnimationTheme();
    this.listeners.forEach(listener => listener(theme));
  }

  // Get theme-specific CSS variables
  getThemeCSS(): Record<string, string> {
    const theme = this.getAnimationTheme();
    
    return {
      '--animation-primary': theme.colors.primary,
      '--animation-secondary': theme.colors.secondary,
      '--animation-accent': theme.colors.accent,
      '--animation-blur': `${theme.effects.blur}px`,
      '--animation-opacity': theme.effects.opacity.toString(),
      '--animation-glow': theme.effects.glow.toString(),
      '--animation-timing-fast': `${theme.timing.fast}ms`,
      '--animation-timing-normal': `${theme.timing.normal}ms`,
      '--animation-timing-slow': `${theme.timing.slow}ms`,
      '--animation-particle-1': theme.colors.particles[0],
      '--animation-particle-2': theme.colors.particles[1],
      '--animation-particle-3': theme.colors.particles[2],
      '--animation-particle-4': theme.colors.particles[3],
      '--animation-particle-5': theme.colors.particles[4],
      '--animation-particle-6': theme.colors.particles[5]
    };
  }

  // Apply theme CSS variables to document
  applyThemeCSS() {
    if (typeof window !== 'undefined') {
      const css = this.getThemeCSS();
      const root = document.documentElement;
      
      Object.entries(css).forEach(([property, value]) => {
        root.style.setProperty(property, value);
      });
    }
  }

  // Get CSS variable value directly
  getCSSVariable(name: string): string {
    if (typeof window !== 'undefined') {
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    }
    return '';
  }

  // Get particle color using CSS variables
  getParticleColor(index: number): string {
    const cssVarName = `--animation-particle-${(index % 6) + 1}`;
    const cssValue = this.getCSSVariable(cssVarName);
    
    if (cssValue) {
      return cssValue;
    }
    
    // Fallback to theme colors
    const theme = this.getAnimationTheme();
    return theme.colors.particles[index % theme.colors.particles.length];
  }

  // Get gradient definition
  getGradient(id: string): string {
    const theme = this.getAnimationTheme();
    const gradient = theme.colors.gradients.find(g => g.id === id);
    
    if (!gradient) return theme.colors.primary;
    
    switch (gradient.type) {
      case 'linear':
        return `linear-gradient(${gradient.direction}deg, ${gradient.colors.join(', ')})`;
      case 'radial':
        return `radial-gradient(circle, ${gradient.colors.join(', ')})`;
      case 'conic':
        return `conic-gradient(from ${gradient.direction}deg, ${gradient.colors.join(', ')})`;
      default:
        return gradient.colors[0];
    }
  }
}

export const themeAdapter = new ThemeAdapter();