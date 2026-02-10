/**
 * Component Type Definitions
 * Comprehensive TypeScript definitions for all animation components
 */

import { ReactNode, CSSProperties, RefObject } from 'react';
import { ParticleType, ParticleBehavior } from './particles';
import { AnimationTheme, GlassmorphismVariant, PatternType, InteractionType, ScrollTrigger } from './index';

// Base Component Props
export interface BaseAnimationProps {
  /** CSS class name */
  className?: string;
  /** Inline styles */
  style?: CSSProperties;
  /** Children elements */
  children?: ReactNode;
  /** Enable/disable animations */
  enabled?: boolean;
  /** Respect reduced motion preferences */
  respectReducedMotion?: boolean;
  /** Enable mobile optimizations */
  enableMobileOptimizations?: boolean;
}

// Particle System Component Props
export interface ParticleSystemComponentProps extends BaseAnimationProps {
  /** Number of particles */
  count?: number;
  /** Particle types to use */
  types?: ParticleType[];
  /** Particle behavior pattern */
  behavior?: ParticleBehavior;
  /** Custom particle colors */
  colors?: string[];
  /** Enable gradients */
  gradients?: boolean;
  /** Particle size range [min, max] */
  sizeRange?: [number, number];
  /** Particle opacity range [min, max] */
  opacityRange?: [number, number];
  /** Animation speed multiplier */
  speed?: number;
  /** Enable mouse interaction */
  interactive?: boolean;
  /** Canvas dimensions */
  width?: number;
  height?: number;
  /** Performance monitoring */
  enablePerformanceMonitoring?: boolean;
  /** Ready callback */
  onReady?: () => void;
  /** Performance update callback */
  onPerformanceUpdate?: (fps: number, particleCount: number) => void;
  /** Enable touch interactions */
  enableTouchInteractions?: boolean;
}

// Interactive Element Component Props
export interface InteractiveElementComponentProps extends BaseAnimationProps {
  /** Interaction type */
  interactionType?: InteractionType;
  /** Magnetic attraction strength */
  magneticStrength?: number;
  /** Hover effect intensity */
  hoverIntensity?: number;
  /** Enable touch interactions */
  enableTouch?: boolean;
  /** Interaction radius */
  interactionRadius?: number;
  /** Animation easing */
  easing?: string;
  /** Interaction callback */
  onInteraction?: (x: number, y: number, type: InteractionType) => void;
}

// Scroll Controller Component Props
export interface ScrollControllerComponentProps extends BaseAnimationProps {
  /** Scroll trigger configuration */
  trigger?: ScrollTrigger;
  /** Animation offset from viewport */
  offset?: number;
  /** Animation duration */
  duration?: number;
  /** Enable parallax effect */
  enableParallax?: boolean;
  /** Parallax speed ratio */
  parallaxSpeed?: number;
  /** Stagger delay for multiple elements */
  staggerDelay?: number;
  /** Scroll callback */
  onScroll?: (progress: number, isVisible: boolean) => void;
}

// Glass Panel Component Props
export interface GlassPanelComponentProps extends BaseAnimationProps {
  /** Glass variant */
  variant?: GlassmorphismVariant;
  /** Blur intensity */
  blur?: number;
  /** Background opacity */
  opacity?: number;
  /** Enable border */
  border?: boolean;
  /** Border radius */
  borderRadius?: number;
  /** Background color */
  backgroundColor?: string;
  /** Enable hover effects */
  enableHover?: boolean;
  /** Z-index for layering */
  zIndex?: number;
}

// Glass Container Component Props
export interface GlassContainerComponentProps extends GlassPanelComponentProps {
  /** Container padding */
  padding?: number | string;
  /** Container margin */
  margin?: number | string;
  /** Maximum width */
  maxWidth?: number | string;
  /** Enable responsive behavior */
  responsive?: boolean;
}

// Glass Modal Component Props
export interface GlassModalComponentProps extends GlassPanelComponentProps {
  /** Modal open state */
  isOpen?: boolean;
  /** Close callback */
  onClose?: () => void;
  /** Enable backdrop click to close */
  closeOnBackdrop?: boolean;
  /** Enable escape key to close */
  closeOnEscape?: boolean;
  /** Modal title */
  title?: string;
  /** Enable animations */
  animated?: boolean;
  /** Animation duration */
  animationDuration?: number;
}

// Morphing Background Component Props
export interface MorphingBackgroundComponentProps extends BaseAnimationProps {
  /** Pattern type */
  patternType?: PatternType;
  /** Animation speed */
  speed?: number;
  /** Effect intensity */
  intensity?: number;
  /** Color palette */
  colors?: string[];
  /** Enable theme synchronization */
  syncWithTheme?: boolean;
  /** Continuous evolution */
  continuousEvolution?: boolean;
  /** Background opacity */
  backgroundOpacity?: number;
}

// Pattern Renderer Component Props
export interface PatternRendererComponentProps extends BaseAnimationProps {
  /** Pattern type */
  type?: PatternType;
  /** Pattern size */
  size?: number;
  /** Pattern spacing */
  spacing?: number;
  /** Pattern colors */
  colors?: string[];
  /** Animation enabled */
  animated?: boolean;
  /** Animation speed */
  animationSpeed?: number;
  /** Pattern opacity */
  opacity?: number;
}

// Accessibility Controls Component Props
export interface AccessibilityControlsComponentProps extends BaseAnimationProps {
  /** Show motion controls */
  showMotionControls?: boolean;
  /** Show performance controls */
  showPerformanceControls?: boolean;
  /** Show theme controls */
  showThemeControls?: boolean;
  /** Control panel position */
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  /** Enable keyboard navigation */
  enableKeyboardNav?: boolean;
  /** Settings change callback */
  onSettingsChange?: (settings: AccessibilitySettings) => void;
}

// Accessibility Settings
export interface AccessibilitySettings {
  prefersReducedMotion: boolean;
  enableAnimations: boolean;
  particleCount: number;
  animationSpeed: number;
  enableComplexEffects: boolean;
  enableAutoplay: boolean;
  enableKeyboardNav: boolean;
  highContrast: boolean;
}

// Component Composition Props
export interface CompositionProps extends BaseAnimationProps {
  /** Component configuration */
  config?: ComponentConfig;
  /** Theme override */
  theme?: Partial<AnimationTheme>;
  /** Performance settings */
  performance?: PerformanceSettings;
  /** Accessibility settings */
  accessibility?: Partial<AccessibilitySettings>;
}

// Component Configuration
export interface ComponentConfig {
  particles?: Partial<ParticleSystemComponentProps>;
  interactive?: Partial<InteractiveElementComponentProps>;
  scroll?: Partial<ScrollControllerComponentProps>;
  glass?: Partial<GlassPanelComponentProps>;
  background?: Partial<MorphingBackgroundComponentProps>;
  patterns?: Partial<PatternRendererComponentProps>;
}

// Performance Settings
export interface PerformanceSettings {
  targetFPS?: number;
  maxParticles?: number;
  enableGPUAcceleration?: boolean;
  enableAdaptiveQuality?: boolean;
  enableBatteryOptimization?: boolean;
  enableVisibilityOptimization?: boolean;
}

// Component Refs
export interface ParticleSystemComponentRef {
  start: () => void;
  stop: () => void;
  pause: () => void;
  resume: () => void;
  getParticleCount: () => number;
  setMousePosition: (x: number, y: number) => void;
  setWind: (x: number, y: number) => void;
  updateConfig: (config: Partial<ParticleSystemComponentProps>) => void;
  getPerformanceMetrics: () => { fps: number; particleCount: number };
}

export interface InteractiveElementComponentRef {
  setInteractionState: (active: boolean) => void;
  getInteractionState: () => boolean;
  setPosition: (x: number, y: number) => void;
  getPosition: () => { x: number; y: number };
  triggerInteraction: (type: InteractionType) => void;
}

export interface ScrollControllerComponentRef {
  getScrollProgress: () => number;
  isVisible: () => boolean;
  triggerAnimation: () => void;
  resetAnimation: () => void;
  setOffset: (offset: number) => void;
}

export interface GlassModalComponentRef {
  open: () => void;
  close: () => void;
  toggle: () => void;
  isOpen: () => boolean;
  focus: () => void;
}

// Event Types
export interface AnimationEvent {
  type: string;
  target: HTMLElement;
  timestamp: number;
  data?: any;
}

export interface InteractionEvent extends AnimationEvent {
  type: 'hover' | 'click' | 'touch' | 'magnetic';
  position: { x: number; y: number };
  force?: number;
}

export interface ScrollEvent extends AnimationEvent {
  type: 'scroll' | 'enter' | 'exit';
  progress: number;
  direction: 'up' | 'down';
  velocity: number;
}

export interface PerformanceEvent extends AnimationEvent {
  type: 'fps' | 'quality' | 'battery';
  fps?: number;
  quality?: 'low' | 'medium' | 'high';
  batteryLevel?: number;
}

// Callback Types
export type AnimationCallback = (event: AnimationEvent) => void;
export type InteractionCallback = (event: InteractionEvent) => void;
export type ScrollCallback = (event: ScrollEvent) => void;
export type PerformanceCallback = (event: PerformanceEvent) => void;

// Configuration Validation
export interface ConfigValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

// Component Factory Types
export interface ComponentFactory<T = any> {
  create: (props: T) => ReactNode;
  validate: (props: T) => ConfigValidation;
  getDefaultProps: () => T;
}

// Animation Preset Types
export interface AnimationPreset {
  name: string;
  description: string;
  config: ComponentConfig;
  preview?: string;
  tags?: string[];
}

// Export all types
export type {
  BaseAnimationProps,
  ParticleSystemComponentProps,
  InteractiveElementComponentProps,
  ScrollControllerComponentProps,
  GlassPanelComponentProps,
  GlassContainerComponentProps,
  GlassModalComponentProps,
  MorphingBackgroundComponentProps,
  PatternRendererComponentProps,
  AccessibilityControlsComponentProps,
  CompositionProps,
  ComponentConfig,
  PerformanceSettings,
  AccessibilitySettings,
  ParticleSystemComponentRef,
  InteractiveElementComponentRef,
  ScrollControllerComponentRef,
  GlassModalComponentRef,
  AnimationEvent,
  InteractionEvent,
  ScrollEvent,
  PerformanceEvent,
  AnimationCallback,
  InteractionCallback,
  ScrollCallback,
  PerformanceCallback,
  ConfigValidation,
  ComponentFactory,
  AnimationPreset
};