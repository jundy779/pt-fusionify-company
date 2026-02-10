/**
 * Covena.ai-Style Animation System
 * Comprehensive component library for modern web animations
 */

// Core Components
export { ParticleSystem } from './components/ParticleSystem';
export type { ParticleSystemProps, ParticleSystemRef } from './components/ParticleSystem';

export { InteractiveElement } from './components/InteractiveElement';
export type { InteractiveElementProps } from './components/InteractiveElement';

export { ScrollController } from './components/ScrollController';
export type { ScrollControllerProps } from './components/ScrollController';

export { GlassPanel } from './components/GlassPanel';
export type { GlassPanelProps } from './components/GlassPanel';

export { GlassContainer } from './components/GlassContainer';
export type { GlassContainerProps } from './components/GlassContainer';

export { GlassModal } from './components/GlassModal';
export type { GlassModalProps } from './components/GlassModal';

export { MorphingBackground } from './components/MorphingBackground';
export type { MorphingBackgroundProps } from './components/MorphingBackground';

export { PatternRenderer } from './components/PatternRenderer';
export type { PatternRendererProps } from './components/PatternRenderer';

export { AccessibilityControls } from './components/AccessibilityControls';
export type { AccessibilityControlsProps } from './components/AccessibilityControls';

// Core Engine
export { ParticleEngine } from './core/ParticleEngine';
export { AnimationEngine } from './core/AnimationEngine';
export { AdaptiveQualityManager, adaptiveQualityManager } from './core/AdaptiveQualityManager';

// Utilities
export { deviceDetector } from './utils/deviceDetection';
export type { DeviceCapabilities, MobileOptimizations } from './utils/deviceDetection';

export { batteryOptimizer, useBatteryOptimizer } from './utils/batteryOptimizer';
export type { BatteryStatus, PowerSavingSettings } from './utils/batteryOptimizer';

export { themeAdapter } from './utils/themeAdapter';
export type { AnimationTheme } from './types';

export { useMotionReducer } from './utils/motionReducer';
export type { MotionReducerSettings } from './utils/motionReducer';

export { createTouchHandler, TouchUtils } from './utils/touchHandler';
export type { TouchPoint, TouchGesture, TouchHandler } from './utils/touchHandler';

export { cssAnimationFallbacks } from './utils/cssAnimationFallbacks';
export type { CSSAnimationConfig } from './utils/cssAnimationFallbacks';

export { default as FramerMotionIntegration } from './utils/framerMotionIntegration';

// Hardware Acceleration and Memory Management
export { 
  hardwareAccelerationManager,
  applyHardwareAcceleration,
  optimizeForAnimation,
  optimizeForParticles,
  optimizeForGlass,
  cleanupOptimizations,
  getPerformanceMetrics,
  enableDebugMode,
  generatePerformanceReport,
  useHardwareAcceleration
} from './utils/hardwareAcceleration';

export { 
  memoryManager,
  registerCleanupTask,
  createManagedInterval,
  createManagedTimeout,
  createManagedAnimationFrame,
  createManagedEventListener,
  getMemoryUsage,
  generateMemoryReport,
  useMemoryManager
} from './utils/memoryManager';
export type { MemoryUsage, CleanupTask, MemoryThresholds } from './utils/memoryManager';

// Configuration
export { animationConfig } from './config/animationConfig';
export { configurationManager, useAnimationConfig } from './config/ConfigurationManager';
export type { 
  AnimationConfiguration, 
  GlobalSettings, 
  UserPreferences 
} from './config/ConfigurationManager';
export { customizationSystem, useCustomization } from './config/CustomizationSystem';
export type { 
  CustomizationOptions, 
  CustomizationGroup, 
  CustomizationTheme 
} from './config/CustomizationSystem';

// Factory
import { CompositionFactory } from './factory/ComponentFactory';

// Types
export type {
  ParticleType,
  ParticleBehavior,
  ParticleSystemConfig,
  Particle,
  ParticlePhysics,
  ParticleAppearance,
  ParticleAnimation,
  ParticleBounds
} from './types/particles';

export type {
  AnimationTheme,
  GradientDefinition,
  InteractionType,
  ScrollTrigger,
  GlassmorphismVariant,
  PatternType,
  DeviceCapabilities as DeviceCapabilitiesType
} from './types';

// Additional Hooks (already exported above with utilities)

// Examples
export { ConfigurationExamples } from './examples/ConfigurationExamples';

// Constants
export {
  ANIMATION_DURATIONS,
  ANIMATION_DELAYS,
  ANIMATION_VARIANTS,
  THREE_ANIMATION_SPEEDS
} from '../constants/animations';

export { Advanced3DScene } from './components/Advanced3DScene';
export type { Advanced3DSceneProps } from './components/Advanced3DScene';

export { LenisScrollTrigger } from './components/LenisScrollTrigger';
export type { LenisScrollTriggerProps } from './components/LenisScrollTrigger';

// Lenis Scrolling
export { LenisScrollController, useLenisScroll } from './utils/lenisScrolling';
export type { LenisScrollOptions, ScrollData } from './utils/lenisScrolling';

// Composition Helpers
export const AnimationSystem = {
  // Particle System Presets
  ParticlePresets: {
    floating: {
      types: ['circle', 'dot'] as ParticleType[],
      behavior: 'float' as ParticleBehavior,
      count: 30,
      speed: 1.0,
      interactive: false
    },
    interactive: {
      types: ['circle', 'triangle'] as ParticleType[],
      behavior: 'magnetic' as ParticleBehavior,
      count: 20,
      speed: 0.8,
      interactive: true
    },
    ambient: {
      types: ['dot'] as ParticleType[],
      behavior: 'drift' as ParticleBehavior,
      count: 50,
      speed: 0.5,
      interactive: false
    },
    energetic: {
      types: ['circle', 'triangle', 'hexagon'] as ParticleType[],
      behavior: 'bounce' as ParticleBehavior,
      count: 40,
      speed: 1.5,
      interactive: true
    }
  },

  // Glass Panel Presets
  GlassPresets: {
    card: {
      variant: 'card' as GlassmorphismVariant,
      blur: 10,
      opacity: 0.8,
      border: true
    },
    modal: {
      variant: 'modal' as GlassmorphismVariant,
      blur: 15,
      opacity: 0.9,
      border: true
    },
    sidebar: {
      variant: 'sidebar' as GlassmorphismVariant,
      blur: 12,
      opacity: 0.85,
      border: false
    },
    overlay: {
      variant: 'overlay' as GlassmorphismVariant,
      blur: 20,
      opacity: 0.7,
      border: false
    }
  },

  // Pattern Presets
  PatternPresets: {
    waves: {
      type: 'waves' as PatternType,
      speed: 1.0,
      intensity: 0.5,
      colors: ['primary', 'secondary']
    },
    grid: {
      type: 'grid' as PatternType,
      speed: 0.8,
      intensity: 0.3,
      colors: ['accent', 'primary']
    },
    organic: {
      type: 'organic' as PatternType,
      speed: 0.6,
      intensity: 0.7,
      colors: ['primary', 'accent', 'secondary']
    },
    geometric: {
      type: 'geometric' as PatternType,
      speed: 1.2,
      intensity: 0.4,
      colors: ['secondary', 'accent']
    }
  },

  // Lenis-Style Presets
  LenisPresets: {
    smoothScroll: {
      duration: 1.2,
      easing: (t: number) => 1 - Math.pow(1 - t, 4), // easeOutQuart
      smooth: 0.1,
      momentum: true
    },
    heroParallax: {
      animation: 'parallax' as const,
      parallaxSpeed: 0.5,
      scrub: true,
      start: 0,
      end: 1
    },
    fadeInUp: {
      animation: 'slide' as const,
      direction: 'up' as const,
      scrub: false,
      duration: 1000,
      start: 0.1,
      end: 0.8
    },
    morphingCard: {
      animation: 'morphing' as const,
      scrub: true,
      start: 0.2,
      end: 0.8
    },
    pinSection: {
      animation: 'fade' as const,
      pin: true,
      pinSpacer: true,
      scrub: true,
      start: 0.1,
      end: 0.9
    }
  },

  // 3D Scene Presets
  Scene3DPresets: {
    geometric: {
      sceneType: 'geometric' as const,
      colorScheme: 'blue' as const,
      intensity: 1.0,
      interactive: true,
      scrollBased: true
    },
    organic: {
      sceneType: 'organic' as const,
      colorScheme: 'green' as const,
      intensity: 0.8,
      interactive: true,
      scrollBased: true
    },
    abstract: {
      sceneType: 'abstract' as const,
      colorScheme: 'purple' as const,
      intensity: 1.2,
      interactive: true,
      scrollBased: true
    },
    minimal: {
      sceneType: 'particles' as const,
      colorScheme: 'monochrome' as const,
      intensity: 0.6,
      interactive: false,
      scrollBased: true
    }
  },

  // Utility Functions
  Utils: {
    // Create optimized settings for device
    getOptimizedSettings: (deviceType: 'mobile' | 'tablet' | 'desktop' = 'desktop') => {
      const capabilities = deviceDetector.detectCapabilities();
      const settings = deviceDetector.getRecommendedSettings();
      
      return {
        ...settings,
        deviceType,
        isMobile: capabilities.isMobile,
        performanceLevel: capabilities.performanceLevel
      };
    },

    // Create theme-aware configuration
    getThemeConfig: () => {
      const theme = themeAdapter.getAnimationTheme();
      return {
        colors: theme.colors,
        effects: theme.effects,
        timing: theme.timing,
        cssVariables: themeAdapter.getThemeCSS()
      };
    },

    // Create accessibility-compliant settings
    getAccessibleSettings: () => {
      const motionReducer = useMotionReducer();
      return {
        enableAnimations: motionReducer.shouldEnableParticles,
        reducedMotion: motionReducer.prefersReducedMotion,
        particleCount: motionReducer.getParticleCount(50),
        animationDuration: motionReducer.getAnimationDuration(1000),
        effectIntensity: motionReducer.getEffectIntensity()
      };
    },

    // Create battery-conscious settings
    getBatteryOptimizedSettings: () => {
      const batterySettings = batteryOptimizer.getCurrentSettings();
      return {
        enableAnimations: batterySettings.enableAnimations,
        maxParticles: batterySettings.maxParticles,
        targetFPS: batterySettings.targetFPS,
        enableComplexEffects: batterySettings.enableComplexEffects,
        reducedQuality: batterySettings.reducedQuality
      };
    },

    // Get current configuration from configuration manager
    getCurrentConfig: () => {
      return configurationManager.getConfiguration();
    },

    // Apply configuration preset
    applyPreset: (presetName: string) => {
      return customizationSystem.applyPreset(presetName);
    },

    // Apply theme
    applyTheme: (themeName: string) => {
      return customizationSystem.applyTheme(themeName);
    },

    // Get recommended settings based on device
    getRecommendedPreset: () => {
      return customizationSystem.getRecommendedPreset();
    },

    // Validate configuration
    validateConfig: (config: ComponentConfig) => {
      return CompositionFactory.validateConfig(config);
    }
  }
};

// Version
export const VERSION = '1.0.0';

// Import for default export
import { ParticleSystem } from './components/ParticleSystem';
import { InteractiveElement } from './components/InteractiveElement';
import { ScrollController } from './components/ScrollController';
import { GlassPanel } from './components/GlassPanel';
import { GlassContainer } from './components/GlassContainer';
import { GlassModal } from './components/GlassModal';
import { MorphingBackground } from './components/MorphingBackground';
import { PatternRenderer } from './components/PatternRenderer';
import { AccessibilityControls } from './components/AccessibilityControls';

// Default export for convenience
export default {
  ParticleSystem,
  InteractiveElement,
  ScrollController,
  GlassPanel,
  GlassContainer,
  GlassModal,
  MorphingBackground,
  PatternRenderer,
  AccessibilityControls,
  AnimationSystem,
  VERSION
};