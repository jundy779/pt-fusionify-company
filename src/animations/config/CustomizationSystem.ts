/**
 * Customization System
 * Advanced customization support for animation components with examples and documentation
 */

import { ComponentConfig, AnimationPreset } from '../types/components';
import { AnimationTheme } from '../types';
import { configurationManager } from './ConfigurationManager';
import { deviceDetector } from '../utils/deviceDetection';
import { batteryOptimizer } from '../utils/batteryOptimizer';

// Customization Interfaces
export interface CustomizationOptions {
  name: string;
  description: string;
  category: 'visual' | 'performance' | 'interaction' | 'accessibility';
  type: 'boolean' | 'number' | 'string' | 'select' | 'color' | 'range';
  defaultValue: any;
  options?: any[];
  min?: number;
  max?: number;
  step?: number;
  validation?: (value: any) => boolean;
  impact?: 'low' | 'medium' | 'high';
  preview?: string;
}

export interface CustomizationGroup {
  name: string;
  description: string;
  icon?: string;
  options: CustomizationOptions[];
}

export interface CustomizationTheme {
  name: string;
  description: string;
  preview?: string;
  config: Partial<AnimationTheme>;
}

// Predefined Customization Groups
export const CUSTOMIZATION_GROUPS: CustomizationGroup[] = [
  {
    name: 'Particles',
    description: 'Customize particle system behavior and appearance',
    icon: '✨',
    options: [
      {
        name: 'Particle Count',
        description: 'Number of particles to display',
        category: 'performance',
        type: 'range',
        defaultValue: 30,
        min: 0,
        max: 200,
        step: 5,
        impact: 'high',
        validation: (value) => value >= 0 && value <= 200
      },
      {
        name: 'Animation Speed',
        description: 'Speed of particle movement',
        category: 'visual',
        type: 'range',
        defaultValue: 1.0,
        min: 0.1,
        max: 3.0,
        step: 0.1,
        impact: 'medium'
      },
      {
        name: 'Particle Types',
        description: 'Types of particles to use',
        category: 'visual',
        type: 'select',
        defaultValue: ['circle', 'dot'],
        options: [
          { value: ['circle'], label: 'Circles Only' },
          { value: ['dot'], label: 'Dots Only' },
          { value: ['circle', 'dot'], label: 'Circles & Dots' },
          { value: ['circle', 'triangle'], label: 'Circles & Triangles' },
          { value: ['circle', 'dot', 'triangle'], label: 'All Types' }
        ],
        impact: 'low'
      },
      {
        name: 'Enable Gradients',
        description: 'Use gradient effects on particles',
        category: 'visual',
        type: 'boolean',
        defaultValue: true,
        impact: 'medium'
      },
      {
        name: 'Interactive Mode',
        description: 'Enable mouse/touch interaction',
        category: 'interaction',
        type: 'boolean',
        defaultValue: false,
        impact: 'medium'
      },
      {
        name: 'Particle Size',
        description: 'Size range for particles',
        category: 'visual',
        type: 'range',
        defaultValue: [2, 8],
        min: 1,
        max: 20,
        step: 1,
        impact: 'low'
      }
    ]
  },
  {
    name: 'Glass Effects',
    description: 'Customize glassmorphism components',
    icon: '🔮',
    options: [
      {
        name: 'Blur Intensity',
        description: 'Backdrop blur strength',
        category: 'visual',
        type: 'range',
        defaultValue: 10,
        min: 0,
        max: 30,
        step: 1,
        impact: 'medium'
      },
      {
        name: 'Background Opacity',
        description: 'Glass panel transparency',
        category: 'visual',
        type: 'range',
        defaultValue: 0.8,
        min: 0.1,
        max: 1.0,
        step: 0.1,
        impact: 'low'
      },
      {
        name: 'Border Style',
        description: 'Enable glass panel borders',
        category: 'visual',
        type: 'boolean',
        defaultValue: true,
        impact: 'low'
      },
      {
        name: 'Hover Effects',
        description: 'Enable hover animations',
        category: 'interaction',
        type: 'boolean',
        defaultValue: true,
        impact: 'low'
      }
    ]
  },
  {
    name: 'Background Patterns',
    description: 'Customize morphing background effects',
    icon: '🌊',
    options: [
      {
        name: 'Pattern Type',
        description: 'Type of background pattern',
        category: 'visual',
        type: 'select',
        defaultValue: 'waves',
        options: [
          { value: 'waves', label: 'Waves' },
          { value: 'grid', label: 'Grid' },
          { value: 'organic', label: 'Organic' },
          { value: 'geometric', label: 'Geometric' }
        ],
        impact: 'medium'
      },
      {
        name: 'Animation Speed',
        description: 'Speed of pattern morphing',
        category: 'visual',
        type: 'range',
        defaultValue: 1.0,
        min: 0.0,
        max: 2.0,
        step: 0.1,
        impact: 'medium'
      },
      {
        name: 'Effect Intensity',
        description: 'Strength of pattern effects',
        category: 'visual',
        type: 'range',
        defaultValue: 0.5,
        min: 0.0,
        max: 1.0,
        step: 0.1,
        impact: 'low'
      },
      {
        name: 'Sync with Theme',
        description: 'Synchronize with theme changes',
        category: 'visual',
        type: 'boolean',
        defaultValue: true,
        impact: 'low'
      }
    ]
  },
  {
    name: 'Performance',
    description: 'Optimize performance and battery usage',
    icon: '⚡',
    options: [
      {
        name: 'Target FPS',
        description: 'Target frames per second',
        category: 'performance',
        type: 'select',
        defaultValue: 60,
        options: [
          { value: 30, label: '30 FPS (Battery Saver)' },
          { value: 60, label: '60 FPS (Standard)' },
          { value: 120, label: '120 FPS (High Performance)' }
        ],
        impact: 'high'
      },
      {
        name: 'Quality Level',
        description: 'Overall animation quality',
        category: 'performance',
        type: 'select',
        defaultValue: 'auto',
        options: [
          { value: 'low', label: 'Low (Best Performance)' },
          { value: 'medium', label: 'Medium (Balanced)' },
          { value: 'high', label: 'High (Best Quality)' },
          { value: 'auto', label: 'Auto (Device Optimized)' }
        ],
        impact: 'high'
      },
      {
        name: 'Battery Optimization',
        description: 'Enable battery-conscious mode',
        category: 'performance',
        type: 'boolean',
        defaultValue: true,
        impact: 'high'
      },
      {
        name: 'GPU Acceleration',
        description: 'Use hardware acceleration',
        category: 'performance',
        type: 'boolean',
        defaultValue: true,
        impact: 'medium'
      }
    ]
  },
  {
    name: 'Accessibility',
    description: 'Accessibility and motion preferences',
    icon: '♿',
    options: [
      {
        name: 'Respect Reduced Motion',
        description: 'Honor system reduced motion preference',
        category: 'accessibility',
        type: 'boolean',
        defaultValue: true,
        impact: 'high'
      },
      {
        name: 'Enable Animations',
        description: 'Master animation toggle',
        category: 'accessibility',
        type: 'boolean',
        defaultValue: true,
        impact: 'high'
      },
      {
        name: 'Keyboard Navigation',
        description: 'Enable keyboard controls',
        category: 'accessibility',
        type: 'boolean',
        defaultValue: true,
        impact: 'low'
      },
      {
        name: 'High Contrast Mode',
        description: 'Use high contrast colors',
        category: 'accessibility',
        type: 'boolean',
        defaultValue: false,
        impact: 'medium'
      },
      {
        name: 'Animation Duration',
        description: 'Speed of animations',
        category: 'accessibility',
        type: 'range',
        defaultValue: 1.0,
        min: 0.5,
        max: 2.0,
        step: 0.1,
        impact: 'medium'
      }
    ]
  }
];

// Predefined Themes
export const CUSTOMIZATION_THEMES: CustomizationTheme[] = [
  {
    name: 'Ocean Blue',
    description: 'Cool blue tones with wave-like effects',
    preview: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    config: {
      colors: {
        primary: '#3b82f6',
        secondary: '#1e40af',
        accent: '#06b6d4',
        particles: ['#3b82f6', '#1e40af', '#06b6d4', '#0ea5e9']
      },
      effects: {
        blur: 12,
        opacity: 0.8,
        glow: true,
        shadows: true
      }
    }
  },
  {
    name: 'Sunset Orange',
    description: 'Warm orange and red gradients',
    preview: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    config: {
      colors: {
        primary: '#f97316',
        secondary: '#dc2626',
        accent: '#fbbf24',
        particles: ['#f97316', '#dc2626', '#fbbf24', '#f59e0b']
      },
      effects: {
        blur: 10,
        opacity: 0.75,
        glow: true,
        shadows: true
      }
    }
  },
  {
    name: 'Forest Green',
    description: 'Natural green tones with organic patterns',
    preview: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    config: {
      colors: {
        primary: '#10b981',
        secondary: '#059669',
        accent: '#34d399',
        particles: ['#10b981', '#059669', '#34d399', '#6ee7b7']
      },
      effects: {
        blur: 8,
        opacity: 0.7,
        glow: false,
        shadows: true
      }
    }
  },
  {
    name: 'Purple Galaxy',
    description: 'Deep purple with cosmic effects',
    preview: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    config: {
      colors: {
        primary: '#8b5cf6',
        secondary: '#7c3aed',
        accent: '#a78bfa',
        particles: ['#8b5cf6', '#7c3aed', '#a78bfa', '#c4b5fd']
      },
      effects: {
        blur: 15,
        opacity: 0.85,
        glow: true,
        shadows: true
      }
    }
  },
  {
    name: 'Monochrome',
    description: 'Clean black and white aesthetic',
    preview: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    config: {
      colors: {
        primary: '#374151',
        secondary: '#1f2937',
        accent: '#6b7280',
        particles: ['#374151', '#1f2937', '#6b7280', '#9ca3af']
      },
      effects: {
        blur: 6,
        opacity: 0.6,
        glow: false,
        shadows: false
      }
    }
  }
];

// Customization System Class
export class CustomizationSystem {
  private presets: Map<string, AnimationPreset> = new Map();
  private themes: Map<string, CustomizationTheme> = new Map();

  constructor() {
    this.initializePresets();
    this.initializeThemes();
  }

  private initializePresets(): void {
    const presets: AnimationPreset[] = [
      {
        name: 'Minimal',
        description: 'Clean and simple with minimal effects',
        config: {
          particles: {
            count: 15,
            types: ['dot'],
            behavior: 'float',
            speed: 0.5,
            interactive: false,
            gradients: false
          },
          glass: {
            blur: 5,
            opacity: 0.9,
            border: false
          },
          background: {
            speed: 0.3,
            intensity: 0.2
          }
        },
        tags: ['minimal', 'clean', 'performance']
      },
      {
        name: 'Standard',
        description: 'Balanced effects for most use cases',
        config: {
          particles: {
            count: 30,
            types: ['circle', 'dot'],
            behavior: 'float',
            speed: 1.0,
            interactive: false,
            gradients: true
          },
          glass: {
            blur: 10,
            opacity: 0.8,
            border: true
          },
          background: {
            speed: 1.0,
            intensity: 0.5
          }
        },
        tags: ['standard', 'balanced']
      },
      {
        name: 'Interactive',
        description: 'Engaging interactive effects',
        config: {
          particles: {
            count: 25,
            types: ['circle', 'triangle'],
            behavior: 'magnetic',
            speed: 1.2,
            interactive: true,
            gradients: true
          },
          interactive: {
            interactionType: 'magnetic',
            magneticStrength: 0.15,
            enableTouch: true
          },
          glass: {
            blur: 12,
            opacity: 0.75,
            border: true,
            enableHover: true
          }
        },
        tags: ['interactive', 'engaging', 'responsive']
      },
      {
        name: 'Performance',
        description: 'High-end effects for powerful devices',
        config: {
          particles: {
            count: 60,
            types: ['circle', 'triangle', 'hexagon'],
            behavior: 'bounce',
            speed: 1.5,
            interactive: true,
            gradients: true
          },
          background: {
            speed: 1.5,
            intensity: 0.8,
            continuousEvolution: true
          },
          glass: {
            blur: 15,
            opacity: 0.7,
            enableHover: true
          }
        },
        tags: ['performance', 'advanced', 'high-end']
      },
      {
        name: 'Battery Saver',
        description: 'Optimized for battery life',
        config: {
          particles: {
            count: 10,
            types: ['dot'],
            behavior: 'drift',
            speed: 0.3,
            interactive: false,
            gradients: false
          },
          background: {
            speed: 0.2,
            intensity: 0.1
          },
          glass: {
            blur: 3,
            opacity: 0.95
          }
        },
        tags: ['battery', 'efficient', 'mobile']
      }
    ];

    presets.forEach(preset => {
      this.presets.set(preset.name, preset);
    });
  }

  private initializeThemes(): void {
    CUSTOMIZATION_THEMES.forEach(theme => {
      this.themes.set(theme.name, theme);
    });
  }

  // Preset Management
  public getPresets(): AnimationPreset[] {
    return Array.from(this.presets.values());
  }

  public getPreset(name: string): AnimationPreset | undefined {
    return this.presets.get(name);
  }

  public applyPreset(name: string): boolean {
    const preset = this.presets.get(name);
    if (preset) {
      configurationManager.updateConfiguration({
        components: preset.config
      });
      return true;
    }
    return false;
  }

  public createCustomPreset(name: string, description: string, config: ComponentConfig, tags: string[] = []): void {
    const preset: AnimationPreset = {
      name,
      description,
      config,
      tags
    };
    this.presets.set(name, preset);
  }

  // Theme Management
  public getThemes(): CustomizationTheme[] {
    return Array.from(this.themes.values());
  }

  public getTheme(name: string): CustomizationTheme | undefined {
    return this.themes.get(name);
  }

  public applyTheme(name: string): boolean {
    const theme = this.themes.get(name);
    if (theme) {
      configurationManager.updateTheme(theme.config);
      return true;
    }
    return false;
  }

  public createCustomTheme(name: string, description: string, config: Partial<AnimationTheme>, preview?: string): void {
    const theme: CustomizationTheme = {
      name,
      description,
      config,
      preview
    };
    this.themes.set(name, theme);
  }

  // Customization Options
  public getCustomizationGroups(): CustomizationGroup[] {
    return CUSTOMIZATION_GROUPS;
  }

  public getCustomizationGroup(name: string): CustomizationGroup | undefined {
    return CUSTOMIZATION_GROUPS.find(group => group.name === name);
  }

  public applyCustomization(groupName: string, optionName: string, value: any): boolean {
    const group = this.getCustomizationGroup(groupName);
    if (!group) return false;

    const option = group.options.find(opt => opt.name === optionName);
    if (!option) return false;

    // Validate value
    if (option.validation && !option.validation(value)) {
      return false;
    }

    // Apply the customization based on group and option
    switch (groupName) {
      case 'Particles':
        this.applyParticleCustomization(optionName, value);
        break;
      case 'Glass Effects':
        this.applyGlassCustomization(optionName, value);
        break;
      case 'Background Patterns':
        this.applyBackgroundCustomization(optionName, value);
        break;
      case 'Performance':
        this.applyPerformanceCustomization(optionName, value);
        break;
      case 'Accessibility':
        this.applyAccessibilityCustomization(optionName, value);
        break;
    }

    return true;
  }

  private applyParticleCustomization(optionName: string, value: any): void {
    const updates: any = {};
    
    switch (optionName) {
      case 'Particle Count':
        updates.count = value;
        break;
      case 'Animation Speed':
        updates.speed = value;
        break;
      case 'Particle Types':
        updates.types = value;
        break;
      case 'Enable Gradients':
        updates.gradients = value;
        break;
      case 'Interactive Mode':
        updates.interactive = value;
        break;
      case 'Particle Size':
        updates.sizeRange = Array.isArray(value) ? value : [2, value];
        break;
    }

    configurationManager.updateComponentConfig('particles', updates);
  }

  private applyGlassCustomization(optionName: string, value: any): void {
    const updates: any = {};
    
    switch (optionName) {
      case 'Blur Intensity':
        updates.blur = value;
        break;
      case 'Background Opacity':
        updates.opacity = value;
        break;
      case 'Border Style':
        updates.border = value;
        break;
      case 'Hover Effects':
        updates.enableHover = value;
        break;
    }

    configurationManager.updateComponentConfig('glass', updates);
  }

  private applyBackgroundCustomization(optionName: string, value: any): void {
    const updates: any = {};
    
    switch (optionName) {
      case 'Pattern Type':
        updates.patternType = value;
        break;
      case 'Animation Speed':
        updates.speed = value;
        break;
      case 'Effect Intensity':
        updates.intensity = value;
        break;
      case 'Sync with Theme':
        updates.syncWithTheme = value;
        break;
    }

    configurationManager.updateComponentConfig('background', updates);
  }

  private applyPerformanceCustomization(optionName: string, value: any): void {
    const updates: any = {};
    
    switch (optionName) {
      case 'Target FPS':
        updates.targetFPS = value;
        break;
      case 'Quality Level':
        configurationManager.updateUserPreferences({ qualityLevel: value });
        return;
      case 'Battery Optimization':
        updates.enableBatteryOptimization = value;
        break;
      case 'GPU Acceleration':
        updates.enableGPUAcceleration = value;
        break;
    }

    configurationManager.updatePerformanceSettings(updates);
  }

  private applyAccessibilityCustomization(optionName: string, value: any): void {
    const updates: any = {};
    
    switch (optionName) {
      case 'Respect Reduced Motion':
        configurationManager.updateGlobalSettings({ respectReducedMotion: value });
        return;
      case 'Enable Animations':
        updates.enableAnimations = value;
        break;
      case 'Keyboard Navigation':
        updates.enableKeyboardNav = value;
        break;
      case 'High Contrast Mode':
        updates.highContrast = value;
        break;
      case 'Animation Duration':
        updates.animationSpeed = value;
        break;
    }

    configurationManager.updateAccessibilitySettings(updates);
  }

  // Utility Methods
  public generateConfigFromOptions(selections: Record<string, any>): ComponentConfig {
    const config: ComponentConfig = {};

    Object.entries(selections).forEach(([key, value]) => {
      const [groupName, optionName] = key.split('.');
      // Apply each selection to build the config
      // This would be expanded based on the specific mapping logic
    });

    return config;
  }

  public getRecommendedPreset(): string {
    const capabilities = deviceDetector.detectCapabilities();
    const batterySettings = batteryOptimizer.getCurrentSettings();

    if (!batterySettings.enableAnimations) {
      return 'Battery Saver';
    }

    if (capabilities.isMobile) {
      return batterySettings.reducedQuality ? 'Minimal' : 'Standard';
    }

    switch (capabilities.performanceLevel) {
      case 'low':
        return 'Minimal';
      case 'medium':
        return 'Standard';
      case 'high':
        return 'Performance';
      default:
        return 'Standard';
    }
  }

  public getCompatibilityInfo(presetName: string): { compatible: boolean; warnings: string[] } {
    const preset = this.presets.get(presetName);
    if (!preset) {
      return { compatible: false, warnings: ['Preset not found'] };
    }

    const warnings: string[] = [];
    const capabilities = deviceDetector.detectCapabilities();

    // Check particle count
    const particleCount = preset.config.particles?.count || 0;
    if (particleCount > 50 && capabilities.performanceLevel === 'low') {
      warnings.push('High particle count may cause performance issues on this device');
    }

    // Check interactive features
    if (preset.config.particles?.interactive && !capabilities.isMobile) {
      warnings.push('Interactive features work best on touch devices');
    }

    // Check glass effects
    if (preset.config.glass?.blur && !capabilities.supportedFeatures.includes('backdrop-filter')) {
      warnings.push('Glass blur effects not supported, fallback will be used');
    }

    return {
      compatible: warnings.length === 0,
      warnings
    };
  }
}

// Global instance
export const customizationSystem = new CustomizationSystem();

// React hook for customization
export function useCustomization() {
  const config = configurationManager.getConfiguration();

  return {
    presets: customizationSystem.getPresets(),
    themes: customizationSystem.getThemes(),
    groups: customizationSystem.getCustomizationGroups(),
    applyPreset: customizationSystem.applyPreset.bind(customizationSystem),
    applyTheme: customizationSystem.applyTheme.bind(customizationSystem),
    applyCustomization: customizationSystem.applyCustomization.bind(customizationSystem),
    createPreset: customizationSystem.createCustomPreset.bind(customizationSystem),
    createTheme: customizationSystem.createCustomTheme.bind(customizationSystem),
    getRecommended: customizationSystem.getRecommendedPreset.bind(customizationSystem),
    getCompatibility: customizationSystem.getCompatibilityInfo.bind(customizationSystem),
    currentConfig: config
  };
}

export default customizationSystem;