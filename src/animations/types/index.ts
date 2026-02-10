// Animation System Types
export interface Vector2D {
  x: number;
  y: number;
}

export interface AnimationConfig {
  performance: {
    targetFPS: number;
    maxParticles: number;
    enableHardwareAcceleration: boolean;
    adaptiveQuality: boolean;
  };
  accessibility: {
    respectReducedMotion: boolean;
    provideFallbacks: boolean;
    enableManualControls: boolean;
  };
  theme: {
    adaptToTheme: boolean;
    transitionDuration: number;
  };
}

export interface DeviceCapabilities {
  isMobile: boolean;
  hasHardwareAcceleration: boolean;
  maxTextureSize: number;
  supportedFeatures: string[];
  performanceLevel: 'low' | 'medium' | 'high';
}

export interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  memoryUsage: number;
  activeAnimations: number;
  droppedFrames: number;
  deviceCapabilities: DeviceCapabilities;
}

export interface AnimationState {
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  opacity?: number;
  backgroundColor?: string;
  borderRadius?: number;
  blur?: number;
  brightness?: number;
  contrast?: number;
}

export interface AnimationTheme {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    particles: string[];
    gradients: GradientDefinition[];
  };
  effects: {
    blur: number;
    opacity: number;
    glow: number;
  };
  timing: {
    fast: number;
    normal: number;
    slow: number;
  };
}

export interface GradientDefinition {
  id: string;
  colors: string[];
  direction: number;
  type: 'linear' | 'radial' | 'conic';
}

export type ParticleType = 'dot' | 'circle' | 'triangle' | 'hexagon' | 'gradient-orb';
export type ParticleBehavior = 'float' | 'drift' | 'orbit' | 'magnetic' | 'physics';
export type InteractionEffect = 'magnetic' | 'repel' | 'follow' | 'glow' | 'ripple';