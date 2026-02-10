import { AnimationConfig, PerformanceMetrics } from '../types';
import { deviceDetector } from '../utils/deviceDetection';
import { performanceMonitor } from '../utils/performanceMonitor';
import { themeAdapter } from '../utils/themeAdapter';
import { animationConfig } from '../config/animationConfig';

export class AnimationEngine {
  private isInitialized = false;
  private isRunning = false;
  private cleanupFunctions: (() => void)[] = [];

  constructor() {
    this.initialize();
  }

  private initialize() {
    if (this.isInitialized) return;

    // Initialize performance monitoring
    performanceMonitor.startMonitoring();

    // Apply initial theme CSS
    themeAdapter.applyThemeCSS();

    // Listen for performance changes and auto-adjust
    const unsubscribePerformance = performanceMonitor.onMetricsUpdate((metrics) => {
      this.handlePerformanceUpdate(metrics);
    });

    // Listen for theme changes and update CSS
    const unsubscribeTheme = themeAdapter.onThemeChange(() => {
      themeAdapter.applyThemeCSS();
    });

    // Store cleanup functions
    this.cleanupFunctions.push(unsubscribePerformance, unsubscribeTheme);

    this.isInitialized = true;
  }

  private handlePerformanceUpdate(metrics: PerformanceMetrics) {
    // Auto-adjust animation config based on performance
    animationConfig.autoAdjustForPerformance(metrics.fps, metrics.droppedFrames);

    // Log performance warnings in development
    if (process.env.NODE_ENV === 'development') {
      if (metrics.fps < 30) {
        console.warn('Animation performance warning: FPS below 30', metrics);
      }
      
      if (metrics.droppedFrames > 15) {
        console.warn('Animation performance warning: High dropped frame count', metrics);
      }
    }
  }

  start() {
    if (this.isRunning) return;
    
    this.initialize();
    this.isRunning = true;
    
    // Start performance monitoring if not already started
    performanceMonitor.startMonitoring();
  }

  stop() {
    if (!this.isRunning) return;
    
    this.isRunning = false;
    
    // Stop performance monitoring
    performanceMonitor.stopMonitoring();
  }

  destroy() {
    this.stop();
    
    // Run all cleanup functions
    this.cleanupFunctions.forEach(cleanup => cleanup());
    this.cleanupFunctions = [];
    
    this.isInitialized = false;
  }

  // Get current configuration
  getConfig(): AnimationConfig {
    return animationConfig.getConfig();
  }

  // Update configuration
  updateConfig(updates: Partial<AnimationConfig>) {
    animationConfig.updateConfig(updates);
  }

  // Get current performance metrics
  getPerformanceMetrics(): PerformanceMetrics {
    return performanceMonitor.getMetrics();
  }

  // Get device capabilities
  getDeviceCapabilities() {
    return deviceDetector.detectCapabilities();
  }

  // Get current theme
  getCurrentTheme() {
    return themeAdapter.getCurrentTheme();
  }

  // Get animation theme data
  getAnimationTheme() {
    return themeAdapter.getAnimationTheme();
  }

  // Check if animations should be reduced
  shouldReduceMotion(): boolean {
    const config = this.getConfig();
    
    if (!config.accessibility.respectReducedMotion) {
      return false;
    }

    // Check system preference
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    return false;
  }

  // Get recommended settings for current device
  getRecommendedSettings() {
    return deviceDetector.getRecommendedSettings();
  }

  // Apply performance preset
  applyPreset(preset: 'performance' | 'quality' | 'accessibility') {
    animationConfig.applyPreset(preset);
  }

  // Check if engine is ready
  isReady(): boolean {
    return this.isInitialized && this.isRunning;
  }

  // Get performance recommendations
  getPerformanceRecommendations(): string[] {
    return performanceMonitor.getPerformanceRecommendations();
  }
}

// Global animation engine instance
export const animationEngine = new AnimationEngine();