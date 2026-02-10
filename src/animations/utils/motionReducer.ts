/**
 * Motion Reducer Utility
 * Handles reduced motion preferences and accessibility features
 */

export interface MotionPreferences {
  prefersReducedMotion: boolean;
  prefersHighContrast: boolean;
  prefersColorScheme: 'light' | 'dark' | 'no-preference';
  forcedColors: boolean;
}

export interface MotionSettings {
  enableAnimations: boolean;
  enableParticles: boolean;
  enableInteractiveEffects: boolean;
  enableBackgroundPatterns: boolean;
  animationDuration: number;
  particleCount: number;
  effectIntensity: number;
}

export class MotionReducer {
  private preferences: MotionPreferences;
  private settings: MotionSettings;
  private listeners: Set<(settings: MotionSettings) => void> = new Set();
  private mediaQueries: MediaQueryList[] = [];

  constructor() {
    this.preferences = this.detectPreferences();
    this.settings = this.calculateSettings();
    this.setupMediaQueryListeners();
  }

  /**
   * Detect user's motion and accessibility preferences
   */
  private detectPreferences(): MotionPreferences {
    if (typeof window === 'undefined') {
      return {
        prefersReducedMotion: false,
        prefersHighContrast: false,
        prefersColorScheme: 'no-preference',
        forcedColors: false
      };
    }

    return {
      prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      prefersHighContrast: window.matchMedia('(prefers-contrast: high)').matches,
      prefersColorScheme: window.matchMedia('(prefers-color-scheme: dark)').matches 
        ? 'dark' 
        : window.matchMedia('(prefers-color-scheme: light)').matches 
          ? 'light' 
          : 'no-preference',
      forcedColors: window.matchMedia('(forced-colors: active)').matches
    };
  }

  /**
   * Calculate motion settings based on preferences
   */
  private calculateSettings(): MotionSettings {
    const { prefersReducedMotion, prefersHighContrast, forcedColors } = this.preferences;

    if (prefersReducedMotion) {
      return {
        enableAnimations: false,
        enableParticles: false,
        enableInteractiveEffects: false,
        enableBackgroundPatterns: false,
        animationDuration: 0,
        particleCount: 0,
        effectIntensity: 0
      };
    }

    // Reduce effects for high contrast or forced colors
    if (prefersHighContrast || forcedColors) {
      return {
        enableAnimations: true,
        enableParticles: true,
        enableInteractiveEffects: true,
        enableBackgroundPatterns: false, // Disable complex backgrounds
        animationDuration: 200, // Faster animations
        particleCount: 10, // Fewer particles
        effectIntensity: 0.3 // Lower intensity
      };
    }

    // Default settings for full motion
    return {
      enableAnimations: true,
      enableParticles: true,
      enableInteractiveEffects: true,
      enableBackgroundPatterns: true,
      animationDuration: 300,
      particleCount: 50,
      effectIntensity: 1.0
    };
  }

  /**
   * Setup media query listeners for preference changes
   */
  private setupMediaQueryListeners(): void {
    if (typeof window === 'undefined') return;

    const queries = [
      '(prefers-reduced-motion: reduce)',
      '(prefers-contrast: high)',
      '(prefers-color-scheme: dark)',
      '(prefers-color-scheme: light)',
      '(forced-colors: active)'
    ];

    queries.forEach(query => {
      const mediaQuery = window.matchMedia(query);
      this.mediaQueries.push(mediaQuery);
      
      const handler = () => {
        this.preferences = this.detectPreferences();
        this.settings = this.calculateSettings();
        this.notifyListeners();
      };

      // Use modern addEventListener if available, fallback to addListener
      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', handler);
      } else {
        mediaQuery.addListener(handler);
      }
    });
  }

  /**
   * Get current motion settings
   */
  public getSettings(): MotionSettings {
    return { ...this.settings };
  }

  /**
   * Get current preferences
   */
  public getPreferences(): MotionPreferences {
    return { ...this.preferences };
  }

  /**
   * Check if reduced motion is preferred
   */
  public prefersReducedMotion(): boolean {
    return this.preferences.prefersReducedMotion;
  }

  /**
   * Check if animations should be enabled
   */
  public shouldEnableAnimations(): boolean {
    return this.settings.enableAnimations;
  }

  /**
   * Check if particles should be enabled
   */
  public shouldEnableParticles(): boolean {
    return this.settings.enableParticles;
  }

  /**
   * Check if interactive effects should be enabled
   */
  public shouldEnableInteractiveEffects(): boolean {
    return this.settings.enableInteractiveEffects;
  }

  /**
   * Check if background patterns should be enabled
   */
  public shouldEnableBackgroundPatterns(): boolean {
    return this.settings.enableBackgroundPatterns;
  }

  /**
   * Get recommended animation duration
   */
  public getAnimationDuration(): number {
    return this.settings.animationDuration;
  }

  /**
   * Get recommended particle count
   */
  public getParticleCount(requestedCount: number): number {
    if (!this.settings.enableParticles) return 0;
    return Math.min(requestedCount, this.settings.particleCount);
  }

  /**
   * Get effect intensity multiplier
   */
  public getEffectIntensity(): number {
    return this.settings.effectIntensity;
  }

  /**
   * Override settings manually (for user preferences)
   */
  public overrideSettings(overrides: Partial<MotionSettings>): void {
    this.settings = { ...this.settings, ...overrides };
    this.notifyListeners();
  }

  /**
   * Reset to system preferences
   */
  public resetToSystemPreferences(): void {
    this.preferences = this.detectPreferences();
    this.settings = this.calculateSettings();
    this.notifyListeners();
  }

  /**
   * Subscribe to settings changes
   */
  public subscribe(listener: (settings: MotionSettings) => void): () => void {
    this.listeners.add(listener);
    
    // Return unsubscribe function
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Notify all listeners of settings changes
   */
  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener(this.settings);
      } catch (error) {
        if (import.meta.env.DEV) {
          console.warn('Error in motion settings listener:', error);
        }
      }
    });
  }

  /**
   * Cleanup media query listeners
   */
  public destroy(): void {
    this.mediaQueries.forEach(mediaQuery => {
      // Use modern removeEventListener if available, fallback to removeListener
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', () => {});
      } else {
        mediaQuery.removeListener(() => {});
      }
    });
    
    this.mediaQueries = [];
    this.listeners.clear();
  }

  /**
   * Get accessibility-friendly alternative text for animations
   */
  public getAlternativeText(animationType: string): string {
    const alternatives: Record<string, string> = {
      'particles': 'Decorative floating elements',
      'waves': 'Animated wave pattern background',
      'grid': 'Animated grid pattern background',
      'organic': 'Flowing organic shapes background',
      'geometric': 'Animated geometric pattern background',
      'spiral': 'Spiral pattern background',
      'hexagon': 'Hexagonal pattern background',
      'noise': 'Textured pattern background',
      'interactive': 'Interactive hover effects',
      'scroll': 'Scroll-triggered animations',
      'glassmorphism': 'Translucent glass-like effects'
    };

    return alternatives[animationType] || 'Animated visual effect';
  }

  /**
   * Generate ARIA attributes for animated elements
   */
  public getAriaAttributes(animationType: string): Record<string, string> {
    const baseAttributes: Record<string, string> = {
      'aria-hidden': 'true',
      'role': 'presentation'
    };

    if (this.preferences.prefersReducedMotion) {
      return {
        ...baseAttributes,
        'aria-label': `Static ${this.getAlternativeText(animationType)}`
      };
    }

    return {
      ...baseAttributes,
      'aria-label': this.getAlternativeText(animationType),
      'aria-live': 'polite'
    };
  }

  /**
   * Check if element should have focus indicators
   */
  public shouldShowFocusIndicators(): boolean {
    return this.preferences.prefersHighContrast || this.preferences.forcedColors;
  }

  /**
   * Get recommended focus indicator styles
   */
  public getFocusIndicatorStyles(): React.CSSProperties {
    if (!this.shouldShowFocusIndicators()) {
      return {};
    }

    return {
      outline: '2px solid currentColor',
      outlineOffset: '2px',
      borderRadius: '4px'
    };
  }
}

// Global instance - lazy initialization
let _motionReducer: MotionReducer | null = null;

export const motionReducer = {
  get instance() {
    if (!_motionReducer) {
      _motionReducer = new MotionReducer();
    }
    return _motionReducer;
  },
  
  reset() {
    if (_motionReducer) {
      _motionReducer.destroy();
      _motionReducer = null;
    }
  }
};

// React hook for using motion reducer
export function useMotionReducer() {
  const [settings, setSettings] = React.useState(() => motionReducer.instance.getSettings());

  React.useEffect(() => {
    const unsubscribe = motionReducer.instance.subscribe(setSettings);
    return unsubscribe;
  }, []);

  return {
    settings,
    preferences: motionReducer.instance.getPreferences(),
    prefersReducedMotion: motionReducer.instance.prefersReducedMotion(),
    shouldEnableAnimations: motionReducer.instance.shouldEnableAnimations(),
    shouldEnableParticles: motionReducer.instance.shouldEnableParticles(),
    shouldEnableInteractiveEffects: motionReducer.instance.shouldEnableInteractiveEffects(),
    shouldEnableBackgroundPatterns: motionReducer.instance.shouldEnableBackgroundPatterns(),
    getAnimationDuration: motionReducer.instance.getAnimationDuration.bind(motionReducer.instance),
    getParticleCount: motionReducer.instance.getParticleCount.bind(motionReducer.instance),
    getEffectIntensity: motionReducer.instance.getEffectIntensity.bind(motionReducer.instance),
    getAriaAttributes: motionReducer.instance.getAriaAttributes.bind(motionReducer.instance),
    getFocusIndicatorStyles: motionReducer.instance.getFocusIndicatorStyles.bind(motionReducer.instance),
    overrideSettings: motionReducer.instance.overrideSettings.bind(motionReducer.instance),
    resetToSystemPreferences: motionReducer.instance.resetToSystemPreferences.bind(motionReducer.instance)
  };
}

// Add React import for the hook
import React from 'react';