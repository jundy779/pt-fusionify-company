/**
 * Configuration Manager
 * Centralized configuration system for animation components with customization support
 */

import { ComponentConfig, PerformanceSettings, AccessibilitySettings } from '../types/components';
import { AnimationTheme } from '../types';
import { deviceDetector } from '../utils/deviceDetection';
import { batteryOptimizer } from '../utils/batteryOptimizer';
import { themeAdapter } from '../utils/themeAdapter';

// Configuration Storage Keys
const CONFIG_STORAGE_KEY = 'covena-animations-config';
const USER_PREFERENCES_KEY = 'covena-animations-preferences';

// Default Configuration
export const DEFAULT_CONFIG: AnimationConfiguration = {
  version: '1.0.0',
  global: {
    enabled: true,
    respectReducedMotion: true,
    enableMobileOptimizations: true,
    enableBatteryOptimizations: true,
    enablePerformanceMonitoring: true,
    debugMode: false
  },
  performance: {
    targetFPS: 60,
    maxParticles: 50,
    enableGPUAcceleration: true,
    enableAdaptiveQuality: true,
    enableBatteryOptimization: true,
    enableVisibilityOptimization: true
  },
  accessibility: {
    prefersReducedMotion: false,
    enableAnimations: true,
    particleCount: 50,
    animationSpeed: 1.0,
    enableComplexEffects: true,
    enableAutoplay: true,
    enableKeyboardNav: true,
    highContrast: false
  },
  components: {
    particles: {
      count: 30,
      types: ['circle', 'dot'],
      behavior: 'float',
      speed: 1.0,
      interactive: false,
      gradients: true,
      sizeRange: [2, 8],
      opacityRange: [0.3, 0.8]
    },
    interactive: {
      interactionType: 'magnetic',
      magneticStrength: 0.1,
      hoverIntensity: 1.0,
      enableTouch: true,
      interactionRadius: 100
    },
    scroll: {
      offset: 0.1,
      duration: 600,
      enableParallax: true,
      parallaxSpeed: 0.5,
      staggerDelay: 100
    },
    glass: {
      variant: 'card',
      blur: 10,
      opacity: 0.8,
      border: true,
      borderRadius: 12,
      enableHover: true
    },
    background: {
      patternType: 'waves',
      speed: 1.0,
      intensity: 0.5,
      syncWithTheme: true,
      continuousEvolution: true,
      backgroundOpacity: 0.1
    }
  },
  theme: {
    colors: {
      primary: '#3b82f6',
      secondary: '#8b5cf6',
      accent: '#06b6d4',
      particles: ['#3b82f6', '#8b5cf6', '#06b6d4']
    },
    effects: {
      blur: 10,
      opacity: 0.8,
      glow: true,
      shadows: true
    },
    timing: {
      fast: 200,
      medium: 400,
      slow: 800
    }
  }
};

// Configuration Interfaces
export interface GlobalSettings {
  enabled: boolean;
  respectReducedMotion: boolean;
  enableMobileOptimizations: boolean;
  enableBatteryOptimizations: boolean;
  enablePerformanceMonitoring: boolean;
  debugMode: boolean;
}

export interface AnimationConfiguration {
  version: string;
  global: GlobalSettings;
  performance: PerformanceSettings;
  accessibility: AccessibilitySettings;
  components: ComponentConfig;
  theme: AnimationTheme;
}

export interface UserPreferences {
  reducedMotion: boolean;
  batteryMode: 'auto' | 'performance' | 'battery';
  qualityLevel: 'auto' | 'low' | 'medium' | 'high';
  customTheme?: Partial<AnimationTheme>;
  disabledComponents: string[];
}

// Configuration Manager Class
export class ConfigurationManager {
  private config: AnimationConfiguration;
  private userPreferences: UserPreferences;
  private listeners: Set<(config: AnimationConfiguration) => void> = new Set();
  private storageAvailable: boolean;

  constructor() {
    this.storageAvailable = this.checkStorageAvailability();
    this.config = this.loadConfiguration();
    this.userPreferences = this.loadUserPreferences();
    this.applyUserPreferences();
    this.setupSystemListeners();
  }

  // Storage Management
  private checkStorageAvailability(): boolean {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }

  private loadConfiguration(): AnimationConfiguration {
    if (!this.storageAvailable) {
      return { ...DEFAULT_CONFIG };
    }

    try {
      const stored = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return this.mergeConfigurations(DEFAULT_CONFIG, parsed);
      }
    } catch (error) {
      console.warn('Failed to load animation configuration:', error);
    }

    return { ...DEFAULT_CONFIG };
  }

  private loadUserPreferences(): UserPreferences {
    const defaultPreferences: UserPreferences = {
      reducedMotion: false,
      batteryMode: 'auto',
      qualityLevel: 'auto',
      disabledComponents: []
    };

    if (!this.storageAvailable) {
      return defaultPreferences;
    }

    try {
      const stored = localStorage.getItem(USER_PREFERENCES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return { ...defaultPreferences, ...parsed };
      }
    } catch (error) {
      console.warn('Failed to load user preferences:', error);
    }

    return defaultPreferences;
  }

  private saveConfiguration(): void {
    if (!this.storageAvailable) return;

    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(this.config));
    } catch (error) {
      console.warn('Failed to save animation configuration:', error);
    }
  }

  private saveUserPreferences(): void {
    if (!this.storageAvailable) return;

    try {
      localStorage.setItem(USER_PREFERENCES_KEY, JSON.stringify(this.userPreferences));
    } catch (error) {
      console.warn('Failed to save user preferences:', error);
    }
  }

  // Configuration Merging
  private mergeConfigurations(base: AnimationConfiguration, override: Partial<AnimationConfiguration>): AnimationConfiguration {
    return {
      version: override.version || base.version,
      global: { ...base.global, ...override.global },
      performance: { ...base.performance, ...override.performance },
      accessibility: { ...base.accessibility, ...override.accessibility },
      components: {
        particles: { ...base.components.particles, ...override.components?.particles },
        interactive: { ...base.components.interactive, ...override.components?.interactive },
        scroll: { ...base.components.scroll, ...override.components?.scroll },
        glass: { ...base.components.glass, ...override.components?.glass },
        background: { ...base.components.background, ...override.components?.background }
      },
      theme: {
        colors: { ...base.theme.colors, ...override.theme?.colors },
        effects: { ...base.theme.effects, ...override.theme?.effects },
        timing: { ...base.theme.timing, ...override.theme?.timing }
      }
    };
  }

  // System Integration
  private setupSystemListeners(): void {
    // Listen for reduced motion changes
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      const handleChange = () => {
        this.userPreferences.reducedMotion = mediaQuery.matches;
        this.applyUserPreferences();
      };
      mediaQuery.addEventListener('change', handleChange);
      handleChange(); // Initial check
    }

    // Listen for battery changes
    const unsubscribeBattery = batteryOptimizer.subscribe((settings) => {
      if (this.userPreferences.batteryMode === 'auto') {
        this.updatePerformanceSettings({
          enableBatteryOptimization: true,
          maxParticles: settings.maxParticles,
          targetFPS: settings.targetFPS
        });
      }
    });

    // Listen for theme changes
    const unsubscribeTheme = themeAdapter.onThemeChange((theme) => {
      if (!this.userPreferences.customTheme) {
        this.updateTheme(theme);
      }
    });
  }

  private applyUserPreferences(): void {
    // Apply reduced motion preference
    if (this.userPreferences.reducedMotion) {
      this.config.accessibility.prefersReducedMotion = true;
      this.config.accessibility.enableAnimations = false;
      this.config.accessibility.enableComplexEffects = false;
    }

    // Apply battery mode
    switch (this.userPreferences.batteryMode) {
      case 'battery':
        this.config.performance.enableBatteryOptimization = true;
        this.config.performance.maxParticles = Math.min(this.config.performance.maxParticles || 50, 20);
        this.config.performance.targetFPS = 30;
        break;
      case 'performance':
        this.config.performance.enableBatteryOptimization = false;
        this.config.performance.maxParticles = 100;
        this.config.performance.targetFPS = 60;
        break;
      case 'auto':
        // Use system detection
        break;
    }

    // Apply quality level
    switch (this.userPreferences.qualityLevel) {
      case 'low':
        this.config.performance.maxParticles = Math.min(this.config.performance.maxParticles || 50, 15);
        this.config.components.particles!.gradients = false;
        this.config.theme.effects.glow = false;
        break;
      case 'medium':
        this.config.performance.maxParticles = Math.min(this.config.performance.maxParticles || 50, 35);
        break;
      case 'high':
        this.config.performance.maxParticles = 100;
        this.config.components.particles!.gradients = true;
        this.config.theme.effects.glow = true;
        break;
      case 'auto':
        // Use device detection
        const capabilities = deviceDetector.detectCapabilities();
        switch (capabilities.performanceLevel) {
          case 'low':
            this.config.performance.maxParticles = 15;
            this.config.components.particles!.gradients = false;
            break;
          case 'medium':
            this.config.performance.maxParticles = 35;
            break;
          case 'high':
            this.config.performance.maxParticles = 50;
            break;
        }
        break;
    }

    // Apply custom theme
    if (this.userPreferences.customTheme) {
      this.config.theme = this.mergeTheme(this.config.theme, this.userPreferences.customTheme);
    }

    this.notifyListeners();
  }

  private mergeTheme(base: AnimationTheme, override: Partial<AnimationTheme>): AnimationTheme {
    return {
      colors: { ...base.colors, ...override.colors },
      effects: { ...base.effects, ...override.effects },
      timing: { ...base.timing, ...override.timing }
    };
  }

  // Public API
  public getConfiguration(): AnimationConfiguration {
    return { ...this.config };
  }

  public getUserPreferences(): UserPreferences {
    return { ...this.userPreferences };
  }

  public updateConfiguration(updates: Partial<AnimationConfiguration>): void {
    this.config = this.mergeConfigurations(this.config, updates);
    this.saveConfiguration();
    this.notifyListeners();
  }

  public updateGlobalSettings(settings: Partial<GlobalSettings>): void {
    this.config.global = { ...this.config.global, ...settings };
    this.saveConfiguration();
    this.notifyListeners();
  }

  public updatePerformanceSettings(settings: Partial<PerformanceSettings>): void {
    this.config.performance = { ...this.config.performance, ...settings };
    this.saveConfiguration();
    this.notifyListeners();
  }

  public updateAccessibilitySettings(settings: Partial<AccessibilitySettings>): void {
    this.config.accessibility = { ...this.config.accessibility, ...settings };
    this.saveConfiguration();
    this.notifyListeners();
  }

  public updateComponentConfig(component: keyof ComponentConfig, config: any): void {
    if (this.config.components[component]) {
      this.config.components[component] = { ...this.config.components[component], ...config };
      this.saveConfiguration();
      this.notifyListeners();
    }
  }

  public updateTheme(theme: Partial<AnimationTheme>): void {
    this.config.theme = this.mergeTheme(this.config.theme, theme);
    this.saveConfiguration();
    this.notifyListeners();
  }

  public updateUserPreferences(preferences: Partial<UserPreferences>): void {
    this.userPreferences = { ...this.userPreferences, ...preferences };
    this.saveUserPreferences();
    this.applyUserPreferences();
  }

  // Preset Management
  public applyPreset(presetName: string): void {
    const presets = {
      'minimal': {
        components: {
          particles: { count: 10, types: ['dot'], gradients: false },
          interactive: { interactionType: 'hover' as const },
          background: { speed: 0.3, intensity: 0.2 }
        },
        performance: { maxParticles: 15, targetFPS: 30 }
      },
      'standard': DEFAULT_CONFIG,
      'enhanced': {
        components: {
          particles: { count: 60, gradients: true, interactive: true },
          interactive: { magneticStrength: 0.15, enableTouch: true },
          background: { speed: 1.2, intensity: 0.7 }
        },
        performance: { maxParticles: 80, targetFPS: 60 }
      },
      'performance': {
        components: {
          particles: { count: 100, gradients: true, interactive: true },
          background: { speed: 1.5, intensity: 0.8 }
        },
        performance: { maxParticles: 150, targetFPS: 60, enableGPUAcceleration: true }
      }
    };

    const preset = presets[presetName as keyof typeof presets];
    if (preset) {
      this.updateConfiguration(preset);
    }
  }

  // Component Management
  public enableComponent(component: keyof ComponentConfig): void {
    const disabled = this.userPreferences.disabledComponents;
    const index = disabled.indexOf(component);
    if (index > -1) {
      disabled.splice(index, 1);
      this.saveUserPreferences();
      this.notifyListeners();
    }
  }

  public disableComponent(component: keyof ComponentConfig): void {
    const disabled = this.userPreferences.disabledComponents;
    if (!disabled.includes(component)) {
      disabled.push(component);
      this.saveUserPreferences();
      this.notifyListeners();
    }
  }

  public isComponentEnabled(component: keyof ComponentConfig): boolean {
    return !this.userPreferences.disabledComponents.includes(component);
  }

  // Validation
  public validateConfiguration(): { isValid: boolean; errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate performance settings
    if (this.config.performance.maxParticles !== undefined && this.config.performance.maxParticles < 0) {
      errors.push('Max particles cannot be negative');
    }
    if (this.config.performance.targetFPS !== undefined && this.config.performance.targetFPS <= 0) {
      errors.push('Target FPS must be positive');
    }

    // Validate component configurations
    if (this.config.components.particles?.count !== undefined && this.config.components.particles.count < 0) {
      errors.push('Particle count cannot be negative');
    }

    // Validate glass component opacity
    if (this.config.components.glass?.opacity !== undefined && 
        (this.config.components.glass.opacity < 0 || this.config.components.glass.opacity > 1)) {
      errors.push('Glass opacity must be between 0 and 1');
    }

    // Performance warnings
    if (this.config.performance.maxParticles !== undefined && this.config.performance.maxParticles > 200) {
      warnings.push('High particle count may impact performance');
    }
    
    if (this.config.components.particles?.count !== undefined && this.config.components.particles.count > 200) {
      warnings.push('High particle count may impact performance');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  // Event System
  public subscribe(listener: (config: AnimationConfiguration) => void): () => void {
    this.listeners.add(listener);
    listener(this.config); // Immediate call with current config
    
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener(this.config);
      } catch (error) {
        console.warn('Error in configuration listener:', error);
      }
    });
  }

  // Reset and Export
  public resetToDefaults(): void {
    this.config = { ...DEFAULT_CONFIG };
    this.userPreferences = {
      reducedMotion: false,
      batteryMode: 'auto',
      qualityLevel: 'auto',
      disabledComponents: []
    };
    this.saveConfiguration();
    this.saveUserPreferences();
    this.notifyListeners();
  }

  public exportConfiguration(): string {
    return JSON.stringify({
      config: this.config,
      preferences: this.userPreferences
    }, null, 2);
  }

  public importConfiguration(configString: string): boolean {
    try {
      const imported = JSON.parse(configString);
      if (imported.config) {
        this.config = this.mergeConfigurations(DEFAULT_CONFIG, imported.config);
      }
      if (imported.preferences) {
        this.userPreferences = { ...this.userPreferences, ...imported.preferences };
      }
      this.saveConfiguration();
      this.saveUserPreferences();
      this.applyUserPreferences();
      return true;
    } catch (error) {
      console.error('Failed to import configuration:', error);
      return false;
    }
  }

  // Cleanup
  public destroy(): void {
    this.listeners.clear();
  }
}

// Global instance
export const configurationManager = new ConfigurationManager();

// React hook for using configuration
import React from 'react';

export function useAnimationConfig() {
  const [config, setConfig] = React.useState(() => configurationManager.getConfiguration());

  React.useEffect(() => {
    const unsubscribe = configurationManager.subscribe(setConfig);
    return unsubscribe;
  }, []);

  return {
    config,
    updateConfig: configurationManager.updateConfiguration.bind(configurationManager),
    updateGlobal: configurationManager.updateGlobalSettings.bind(configurationManager),
    updatePerformance: configurationManager.updatePerformanceSettings.bind(configurationManager),
    updateAccessibility: configurationManager.updateAccessibilitySettings.bind(configurationManager),
    updateComponent: configurationManager.updateComponentConfig.bind(configurationManager),
    updateTheme: configurationManager.updateTheme.bind(configurationManager),
    updatePreferences: configurationManager.updateUserPreferences.bind(configurationManager),
    applyPreset: configurationManager.applyPreset.bind(configurationManager),
    enableComponent: configurationManager.enableComponent.bind(configurationManager),
    disableComponent: configurationManager.disableComponent.bind(configurationManager),
    isComponentEnabled: configurationManager.isComponentEnabled.bind(configurationManager),
    validate: configurationManager.validateConfiguration.bind(configurationManager),
    reset: configurationManager.resetToDefaults.bind(configurationManager),
    export: configurationManager.exportConfiguration.bind(configurationManager),
    import: configurationManager.importConfiguration.bind(configurationManager)
  };
}

export default configurationManager;