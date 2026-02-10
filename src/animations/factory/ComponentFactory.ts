/**
 * Component Factory
 * Factory functions for creating animation components with consistent APIs
 */

import React from 'react';
import { 
  ComponentFactory, 
  ConfigValidation, 
  AnimationPreset,
  ParticleSystemComponentProps,
  InteractiveElementComponentProps,
  ScrollControllerComponentProps,
  GlassPanelComponentProps,
  MorphingBackgroundComponentProps,
  ComponentConfig
} from '../types/components';
import { ParticleSystem } from '../components/ParticleSystem';
import { InteractiveElement } from '../components/InteractiveElement';
import { ScrollController } from '../components/ScrollController';
import { GlassPanel } from '../components/GlassPanel';
import { MorphingBackground } from '../components/MorphingBackground';
import { deviceDetector } from '../utils/deviceDetection';
import { themeAdapter } from '../utils/themeAdapter';
import { batteryOptimizer } from '../utils/batteryOptimizer';

// Validation Utilities
class ConfigValidator {
  static validateParticleSystem(props: ParticleSystemComponentProps): ConfigValidation {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate count
    if (props.count !== undefined) {
      if (props.count < 0) errors.push('Particle count cannot be negative');
      if (props.count > 200) warnings.push('High particle count may impact performance');
    }

    // Validate size range
    if (props.sizeRange) {
      if (props.sizeRange[0] >= props.sizeRange[1]) {
        errors.push('Size range minimum must be less than maximum');
      }
      if (props.sizeRange[0] < 1) warnings.push('Very small particles may not be visible');
    }

    // Validate opacity range
    if (props.opacityRange) {
      if (props.opacityRange[0] < 0 || props.opacityRange[1] > 1) {
        errors.push('Opacity range must be between 0 and 1');
      }
    }

    // Validate speed
    if (props.speed !== undefined && props.speed < 0) {
      errors.push('Animation speed cannot be negative');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  static validateInteractiveElement(props: InteractiveElementComponentProps): ConfigValidation {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate magnetic strength
    if (props.magneticStrength !== undefined) {
      if (props.magneticStrength < 0) errors.push('Magnetic strength cannot be negative');
      if (props.magneticStrength > 2) warnings.push('High magnetic strength may cause jarring animations');
    }

    // Validate interaction radius
    if (props.interactionRadius !== undefined && props.interactionRadius < 0) {
      errors.push('Interaction radius cannot be negative');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  static validateScrollController(props: ScrollControllerComponentProps): ConfigValidation {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate offset
    if (props.offset !== undefined && (props.offset < -1 || props.offset > 1)) {
      warnings.push('Offset values outside -1 to 1 range may cause unexpected behavior');
    }

    // Validate duration
    if (props.duration !== undefined && props.duration <= 0) {
      errors.push('Animation duration must be positive');
    }

    // Validate parallax speed
    if (props.parallaxSpeed !== undefined && props.parallaxSpeed < 0) {
      errors.push('Parallax speed cannot be negative');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  static validateGlassPanel(props: GlassPanelComponentProps): ConfigValidation {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate blur
    if (props.blur !== undefined && props.blur < 0) {
      errors.push('Blur value cannot be negative');
    }

    // Validate opacity
    if (props.opacity !== undefined && (props.opacity < 0 || props.opacity > 1)) {
      errors.push('Opacity must be between 0 and 1');
    }

    // Check browser support
    const capabilities = deviceDetector.detectCapabilities();
    if (!capabilities.supportedFeatures.includes('backdrop-filter')) {
      warnings.push('Backdrop filter not supported, fallback will be used');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  static validateMorphingBackground(props: MorphingBackgroundComponentProps): ConfigValidation {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate speed
    if (props.speed !== undefined && props.speed < 0) {
      errors.push('Animation speed cannot be negative');
    }

    // Validate intensity
    if (props.intensity !== undefined && (props.intensity < 0 || props.intensity > 1)) {
      errors.push('Intensity must be between 0 and 1');
    }

    // Validate colors
    if (props.colors && props.colors.length === 0) {
      warnings.push('Empty color array, default colors will be used');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}

// Component Factories
export const ParticleSystemFactory: ComponentFactory<ParticleSystemComponentProps> = {
  create: (props) => React.createElement(ParticleSystem, props),
  
  validate: (props) => ConfigValidator.validateParticleSystem(props),
  
  getDefaultProps: () => {
    const capabilities = deviceDetector.detectCapabilities();
    const settings = deviceDetector.getRecommendedSettings();
    const theme = themeAdapter.getAnimationTheme();
    
    return {
      count: settings.maxParticles,
      types: ['circle', 'dot'],
      behavior: 'float',
      colors: theme.colors.particles,
      gradients: true,
      sizeRange: [2, 8],
      opacityRange: [0.3, 0.8],
      speed: 1.0,
      interactive: false,
      enablePerformanceMonitoring: true,
      respectReducedMotion: true,
      enableMobileOptimizations: capabilities.isMobile,
      enableTouchInteractions: capabilities.isMobile
    };
  }
};

export const InteractiveElementFactory: ComponentFactory<InteractiveElementComponentProps> = {
  create: (props) => React.createElement(InteractiveElement, props),
  
  validate: (props) => ConfigValidator.validateInteractiveElement(props),
  
  getDefaultProps: () => ({
    interactionType: 'magnetic',
    magneticStrength: 0.1,
    hoverIntensity: 1.0,
    enableTouch: deviceDetector.detectCapabilities().isMobile,
    interactionRadius: 100,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
  })
};

export const ScrollControllerFactory: ComponentFactory<ScrollControllerComponentProps> = {
  create: (props) => React.createElement(ScrollController, props),
  
  validate: (props) => ConfigValidator.validateScrollController(props),
  
  getDefaultProps: () => ({
    offset: 0.1,
    duration: 600,
    enableParallax: true,
    parallaxSpeed: 0.5,
    staggerDelay: 100
  })
};

export const GlassPanelFactory: ComponentFactory<GlassPanelComponentProps> = {
  create: (props) => React.createElement(GlassPanel, props),
  
  validate: (props) => ConfigValidator.validateGlassPanel(props),
  
  getDefaultProps: () => {
    const theme = themeAdapter.getAnimationTheme();
    return {
      variant: 'card',
      blur: theme.effects.blur,
      opacity: theme.effects.opacity,
      border: true,
      borderRadius: 12,
      enableHover: true,
      zIndex: 1
    };
  }
};

export const MorphingBackgroundFactory: ComponentFactory<MorphingBackgroundComponentProps> = {
  create: (props) => React.createElement(MorphingBackground, props),
  
  validate: (props) => ConfigValidator.validateMorphingBackground(props),
  
  getDefaultProps: () => {
    const theme = themeAdapter.getAnimationTheme();
    return {
      patternType: 'waves',
      speed: 1.0,
      intensity: 0.5,
      colors: theme.colors.particles,
      syncWithTheme: true,
      continuousEvolution: true,
      backgroundOpacity: 0.1
    };
  }
};

// Preset Configurations
export const AnimationPresets: AnimationPreset[] = [
  {
    name: 'Floating Particles',
    description: 'Gentle floating particles for ambient background effects',
    config: {
      particles: {
        count: 30,
        types: ['circle', 'dot'],
        behavior: 'float',
        speed: 0.8,
        interactive: false
      }
    },
    tags: ['ambient', 'background', 'subtle']
  },
  
  {
    name: 'Interactive Showcase',
    description: 'Interactive particles that respond to mouse and touch',
    config: {
      particles: {
        count: 25,
        types: ['circle', 'triangle'],
        behavior: 'magnetic',
        speed: 1.0,
        interactive: true
      },
      interactive: {
        interactionType: 'magnetic',
        magneticStrength: 0.15,
        enableTouch: true
      }
    },
    tags: ['interactive', 'engaging', 'responsive']
  },
  
  {
    name: 'Glass Morphism Card',
    description: 'Modern glassmorphism card with backdrop blur',
    config: {
      glass: {
        variant: 'card',
        blur: 12,
        opacity: 0.8,
        border: true,
        enableHover: true
      }
    },
    tags: ['glass', 'modern', 'card']
  },
  
  {
    name: 'Animated Background',
    description: 'Morphing background patterns with theme synchronization',
    config: {
      background: {
        patternType: 'waves',
        speed: 0.6,
        intensity: 0.4,
        syncWithTheme: true,
        continuousEvolution: true
      }
    },
    tags: ['background', 'animated', 'theme-aware']
  },
  
  {
    name: 'Scroll Reveal',
    description: 'Elements that animate into view on scroll',
    config: {
      scroll: {
        offset: 0.2,
        duration: 800,
        enableParallax: true,
        staggerDelay: 150
      }
    },
    tags: ['scroll', 'reveal', 'parallax']
  },
  
  {
    name: 'Performance Optimized',
    description: 'Battery and performance conscious configuration',
    config: {
      particles: {
        count: 15,
        types: ['dot'],
        behavior: 'drift',
        speed: 0.5,
        interactive: false,
        enableMobileOptimizations: true
      }
    },
    tags: ['performance', 'battery', 'mobile']
  }
];

// Composition Factory
export class CompositionFactory {
  static createFromPreset(presetName: string, overrides?: Partial<ComponentConfig>): ComponentConfig {
    const preset = AnimationPresets.find(p => p.name === presetName);
    if (!preset) {
      throw new Error(`Preset "${presetName}" not found`);
    }
    
    return {
      ...preset.config,
      ...overrides
    };
  }
  
  static createOptimizedConfig(): ComponentConfig {
    const capabilities = deviceDetector.detectCapabilities();
    const batterySettings = batteryOptimizer.getCurrentSettings();
    const theme = themeAdapter.getAnimationTheme();
    
    // Base configuration
    let config: ComponentConfig = {
      particles: ParticleSystemFactory.getDefaultProps(),
      interactive: InteractiveElementFactory.getDefaultProps(),
      scroll: ScrollControllerFactory.getDefaultProps(),
      glass: GlassPanelFactory.getDefaultProps(),
      background: MorphingBackgroundFactory.getDefaultProps()
    };
    
    // Apply device optimizations
    if (capabilities.isMobile) {
      config.particles = {
        ...config.particles,
        count: Math.floor((config.particles?.count || 30) * 0.6),
        enableMobileOptimizations: true,
        enableTouchInteractions: true
      };
      
      config.interactive = {
        ...config.interactive,
        enableTouch: true,
        interactionRadius: 120 // Larger for touch
      };
    }
    
    // Apply battery optimizations
    if (!batterySettings.enableAnimations) {
      config.particles = {
        ...config.particles,
        count: 0
      };
      
      config.background = {
        ...config.background,
        speed: 0
      };
    } else if (batterySettings.reducedQuality) {
      config.particles = {
        ...config.particles,
        count: Math.min(config.particles?.count || 30, batterySettings.maxParticles),
        gradients: false
      };
      
      config.glass = {
        ...config.glass,
        blur: Math.min(config.glass?.blur || 10, 8)
      };
    }
    
    // Apply performance level optimizations
    switch (capabilities.performanceLevel) {
      case 'low':
        config.particles = {
          ...config.particles,
          count: Math.min(config.particles?.count || 30, 10),
          types: ['dot'],
          gradients: false
        };
        break;
        
      case 'medium':
        config.particles = {
          ...config.particles,
          count: Math.min(config.particles?.count || 30, 25)
        };
        break;
        
      case 'high':
        // Use full configuration
        break;
    }
    
    return config;
  }
  
  static validateConfig(config: ComponentConfig): ConfigValidation {
    const allErrors: string[] = [];
    const allWarnings: string[] = [];
    
    // Validate each component configuration
    if (config.particles) {
      const validation = ParticleSystemFactory.validate(config.particles);
      allErrors.push(...validation.errors);
      allWarnings.push(...validation.warnings);
    }
    
    if (config.interactive) {
      const validation = InteractiveElementFactory.validate(config.interactive);
      allErrors.push(...validation.errors);
      allWarnings.push(...validation.warnings);
    }
    
    if (config.scroll) {
      const validation = ScrollControllerFactory.validate(config.scroll);
      allErrors.push(...validation.errors);
      allWarnings.push(...validation.warnings);
    }
    
    if (config.glass) {
      const validation = GlassPanelFactory.validate(config.glass);
      allErrors.push(...validation.errors);
      allWarnings.push(...validation.warnings);
    }
    
    if (config.background) {
      const validation = MorphingBackgroundFactory.validate(config.background);
      allErrors.push(...validation.errors);
      allWarnings.push(...validation.warnings);
    }
    
    return {
      isValid: allErrors.length === 0,
      errors: allErrors,
      warnings: allWarnings
    };
  }
}

// Export all factories
export default {
  ParticleSystemFactory,
  InteractiveElementFactory,
  ScrollControllerFactory,
  GlassPanelFactory,
  MorphingBackgroundFactory,
  CompositionFactory,
  AnimationPresets,
  ConfigValidator
};