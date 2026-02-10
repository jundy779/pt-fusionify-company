import { PerformanceMetrics, DeviceCapabilities } from '../types';
import { performanceMonitor } from '../utils/performanceMonitor';
import { deviceDetector } from '../utils/deviceDetection';
import { animationConfig } from '../config/animationConfig';

export interface QualityLevel {
  name: 'low' | 'medium' | 'high' | 'ultra';
  maxParticles: number;
  targetFPS: number;
  enableComplexAnimations: boolean;
  enableParallax: boolean;
  enableGlassmorphism: boolean;
  enableTrails: boolean;
  enableGlow: boolean;
  particleSize: number;
  animationSpeed: number;
}

export interface AdaptiveSettings {
  currentQuality: QualityLevel;
  autoAdjust: boolean;
  performanceHistory: PerformanceMetrics[];
  adjustmentCooldown: number;
  lastAdjustment: number;
}

export class AdaptiveQualityManager {
  private settings: AdaptiveSettings;
  private qualityLevels: Record<string, QualityLevel>;
  private listeners: ((quality: QualityLevel) => void)[] = [];
  private monitoringInterval: number | null = null;
  private isMonitoring = false;

  constructor() {
    this.qualityLevels = this.createQualityLevels();
    this.settings = this.createDefaultSettings();
    this.setupPerformanceMonitoring();
  }

  private createQualityLevels(): Record<string, QualityLevel> {
    const deviceCapabilities = deviceDetector.detectCapabilities();
    const baseParticles = deviceCapabilities.isMobile ? 20 : 50;

    return {
      low: {
        name: 'low',
        maxParticles: Math.max(5, Math.floor(baseParticles * 0.3)),
        targetFPS: 30,
        enableComplexAnimations: false,
        enableParallax: false,
        enableGlassmorphism: false,
        enableTrails: false,
        enableGlow: false,
        particleSize: 0.7,
        animationSpeed: 0.5
      },
      medium: {
        name: 'medium',
        maxParticles: Math.floor(baseParticles * 0.6),
        targetFPS: 45,
        enableComplexAnimations: true,
        enableParallax: deviceCapabilities.supportedFeatures.includes('css-3d-transforms'),
        enableGlassmorphism: deviceCapabilities.supportedFeatures.includes('backdrop-filter'),
        enableTrails: true,
        enableGlow: false,
        particleSize: 0.85,
        animationSpeed: 0.75
      },
      high: {
        name: 'high',
        maxParticles: baseParticles,
        targetFPS: 60,
        enableComplexAnimations: true,
        enableParallax: true,
        enableGlassmorphism: deviceCapabilities.supportedFeatures.includes('backdrop-filter'),
        enableTrails: true,
        enableGlow: true,
        particleSize: 1.0,
        animationSpeed: 1.0
      },
      ultra: {
        name: 'ultra',
        maxParticles: Math.floor(baseParticles * 1.5),
        targetFPS: 60,
        enableComplexAnimations: true,
        enableParallax: true,
        enableGlassmorphism: true,
        enableTrails: true,
        enableGlow: true,
        particleSize: 1.2,
        animationSpeed: 1.2
      }
    };
  }

  private createDefaultSettings(): AdaptiveSettings {
    const deviceCapabilities = deviceDetector.detectCapabilities();
    let initialQuality: QualityLevel;

    // Set initial quality based on device capabilities
    switch (deviceCapabilities.performanceLevel) {
      case 'low':
        initialQuality = this.qualityLevels.low;
        break;
      case 'medium':
        initialQuality = this.qualityLevels.medium;
        break;
      case 'high':
        initialQuality = deviceCapabilities.isMobile ? this.qualityLevels.medium : this.qualityLevels.high;
        break;
      default:
        initialQuality = this.qualityLevels.medium;
    }

    return {
      currentQuality: initialQuality,
      autoAdjust: true,
      performanceHistory: [],
      adjustmentCooldown: 3000, // 3 seconds
      lastAdjustment: 0
    };
  }

  private setupPerformanceMonitoring() {
    performanceMonitor.onMetricsUpdate((metrics) => {
      this.recordPerformanceMetrics(metrics);
      
      if (this.settings.autoAdjust) {
        this.evaluateQualityAdjustment(metrics);
      }
    });
  }

  private recordPerformanceMetrics(metrics: PerformanceMetrics) {
    this.settings.performanceHistory.push(metrics);
    
    // Keep only last 20 measurements (roughly 20 seconds at 1Hz)
    if (this.settings.performanceHistory.length > 20) {
      this.settings.performanceHistory.shift();
    }
  }

  private evaluateQualityAdjustment(metrics: PerformanceMetrics) {
    const now = Date.now();
    
    // Check cooldown period
    if (now - this.settings.lastAdjustment < this.settings.adjustmentCooldown) {
      return;
    }

    // Need at least 5 measurements for reliable assessment
    if (this.settings.performanceHistory.length < 5) {
      return;
    }

    const avgMetrics = this.calculateAverageMetrics();
    const currentQuality = this.settings.currentQuality;
    
    // Determine if adjustment is needed
    const shouldDecrease = this.shouldDecreaseQuality(avgMetrics, currentQuality);
    const shouldIncrease = this.shouldIncreaseQuality(avgMetrics, currentQuality);

    if (shouldDecrease) {
      this.decreaseQuality();
    } else if (shouldIncrease) {
      this.increaseQuality();
    }
  }

  private calculateAverageMetrics(): PerformanceMetrics {
    const history = this.settings.performanceHistory;
    const count = history.length;
    
    if (count === 0) {
      return performanceMonitor.getMetrics();
    }

    const sum = history.reduce((acc, metrics) => ({
      fps: acc.fps + metrics.fps,
      frameTime: acc.frameTime + metrics.frameTime,
      memoryUsage: acc.memoryUsage + metrics.memoryUsage,
      activeAnimations: acc.activeAnimations + metrics.activeAnimations,
      droppedFrames: acc.droppedFrames + metrics.droppedFrames,
      deviceCapabilities: metrics.deviceCapabilities // Use latest
    }), {
      fps: 0,
      frameTime: 0,
      memoryUsage: 0,
      activeAnimations: 0,
      droppedFrames: 0,
      deviceCapabilities: history[0].deviceCapabilities
    });

    return {
      fps: sum.fps / count,
      frameTime: sum.frameTime / count,
      memoryUsage: sum.memoryUsage / count,
      activeAnimations: sum.activeAnimations / count,
      droppedFrames: sum.droppedFrames / count,
      deviceCapabilities: sum.deviceCapabilities
    };
  }

  private shouldDecreaseQuality(avgMetrics: PerformanceMetrics, currentQuality: QualityLevel): boolean {
    // Decrease quality if performance is poor
    const targetFPS = currentQuality.targetFPS;
    const fpsThreshold = targetFPS * 0.8; // 80% of target
    const droppedFrameThreshold = 15;
    const memoryThreshold = 150; // MB

    return (
      avgMetrics.fps < fpsThreshold ||
      avgMetrics.droppedFrames > droppedFrameThreshold ||
      avgMetrics.memoryUsage > memoryThreshold
    );
  }

  private shouldIncreaseQuality(avgMetrics: PerformanceMetrics, currentQuality: QualityLevel): boolean {
    // Increase quality if performance is excellent
    const targetFPS = currentQuality.targetFPS;
    const fpsThreshold = Math.min(60, targetFPS * 1.1); // 110% of target, max 60
    const droppedFrameThreshold = 3;
    const memoryThreshold = 50; // MB

    return (
      avgMetrics.fps >= fpsThreshold &&
      avgMetrics.droppedFrames <= droppedFrameThreshold &&
      avgMetrics.memoryUsage <= memoryThreshold &&
      currentQuality.name !== 'ultra' // Don't go beyond ultra
    );
  }

  private decreaseQuality() {
    const currentName = this.settings.currentQuality.name;
    let newQuality: QualityLevel;

    switch (currentName) {
      case 'ultra':
        newQuality = this.qualityLevels.high;
        break;
      case 'high':
        newQuality = this.qualityLevels.medium;
        break;
      case 'medium':
        newQuality = this.qualityLevels.low;
        break;
      case 'low':
        return; // Already at lowest quality
      default:
        newQuality = this.qualityLevels.low;
    }

    this.setQuality(newQuality);
    console.log(`Quality decreased to ${newQuality.name}`);
  }

  private increaseQuality() {
    const currentName = this.settings.currentQuality.name;
    let newQuality: QualityLevel;

    switch (currentName) {
      case 'low':
        newQuality = this.qualityLevels.medium;
        break;
      case 'medium':
        newQuality = this.qualityLevels.high;
        break;
      case 'high':
        newQuality = this.qualityLevels.ultra;
        break;
      case 'ultra':
        return; // Already at highest quality
      default:
        newQuality = this.qualityLevels.medium;
    }

    this.setQuality(newQuality);
    console.log(`Quality increased to ${newQuality.name}`);
  }

  // Public methods
  setQuality(quality: QualityLevel | string) {
    let newQuality: QualityLevel;
    
    if (typeof quality === 'string') {
      newQuality = this.qualityLevels[quality];
      if (!newQuality) {
        console.warn(`Unknown quality level: ${quality}`);
        return;
      }
    } else {
      newQuality = quality;
    }

    const oldQuality = this.settings.currentQuality;
    this.settings.currentQuality = newQuality;
    this.settings.lastAdjustment = Date.now();

    // Update animation config
    animationConfig.updateConfig({
      performance: {
        ...animationConfig.getConfig().performance,
        maxParticles: newQuality.maxParticles,
        targetFPS: newQuality.targetFPS
      }
    });

    // Notify listeners
    this.notifyListeners(newQuality);

    // Log quality change
    if (process.env.NODE_ENV === 'development') {
      console.log(`Quality changed from ${oldQuality.name} to ${newQuality.name}`, {
        maxParticles: newQuality.maxParticles,
        targetFPS: newQuality.targetFPS,
        features: {
          complexAnimations: newQuality.enableComplexAnimations,
          parallax: newQuality.enableParallax,
          glassmorphism: newQuality.enableGlassmorphism,
          trails: newQuality.enableTrails,
          glow: newQuality.enableGlow
        }
      });
    }
  }

  getCurrentQuality(): QualityLevel {
    return { ...this.settings.currentQuality };
  }

  getAvailableQualities(): QualityLevel[] {
    return Object.values(this.qualityLevels);
  }

  setAutoAdjust(enabled: boolean) {
    this.settings.autoAdjust = enabled;
    
    if (enabled && !this.isMonitoring) {
      this.startMonitoring();
    } else if (!enabled && this.isMonitoring) {
      this.stopMonitoring();
    }
  }

  isAutoAdjustEnabled(): boolean {
    return this.settings.autoAdjust;
  }

  getPerformanceHistory(): PerformanceMetrics[] {
    return [...this.settings.performanceHistory];
  }

  // Subscribe to quality changes
  onQualityChange(callback: (quality: QualityLevel) => void) {
    this.listeners.push(callback);
    
    // Call immediately with current quality
    callback(this.getCurrentQuality());
    
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  private notifyListeners(quality: QualityLevel) {
    this.listeners.forEach(listener => listener(quality));
  }

  private startMonitoring() {
    if (this.isMonitoring) return;
    
    this.isMonitoring = true;
    performanceMonitor.startMonitoring();
  }

  private stopMonitoring() {
    if (!this.isMonitoring) return;
    
    this.isMonitoring = false;
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
  }

  // Force quality evaluation (useful for testing)
  forceEvaluation() {
    const currentMetrics = performanceMonitor.getMetrics();
    this.evaluateQualityAdjustment(currentMetrics);
  }

  // Reset to device-appropriate quality
  resetToDefault() {
    const deviceCapabilities = deviceDetector.detectCapabilities();
    let defaultQuality: QualityLevel;

    switch (deviceCapabilities.performanceLevel) {
      case 'low':
        defaultQuality = this.qualityLevels.low;
        break;
      case 'medium':
        defaultQuality = this.qualityLevels.medium;
        break;
      case 'high':
        defaultQuality = deviceCapabilities.isMobile ? this.qualityLevels.medium : this.qualityLevels.high;
        break;
      default:
        defaultQuality = this.qualityLevels.medium;
    }

    this.setQuality(defaultQuality);
  }

  // Get quality recommendations based on current performance
  getQualityRecommendations(): string[] {
    const avgMetrics = this.calculateAverageMetrics();
    const currentQuality = this.settings.currentQuality;
    const recommendations: string[] = [];

    if (avgMetrics.fps < currentQuality.targetFPS * 0.8) {
      recommendations.push('Consider reducing particle count');
      recommendations.push('Disable complex animations');
      recommendations.push('Lower quality level');
    }

    if (avgMetrics.droppedFrames > 10) {
      recommendations.push('Enable adaptive quality');
      recommendations.push('Reduce animation speed');
    }

    if (avgMetrics.memoryUsage > 100) {
      recommendations.push('Disable particle trails');
      recommendations.push('Reduce particle size');
      recommendations.push('Enable memory cleanup');
    }

    if (avgMetrics.deviceCapabilities.isMobile) {
      recommendations.push('Use mobile-optimized settings');
      recommendations.push('Disable glassmorphism on older devices');
    }

    return recommendations;
  }

  destroy() {
    this.stopMonitoring();
    this.listeners = [];
    this.settings.performanceHistory = [];
  }
}

// Global adaptive quality manager instance
export const adaptiveQualityManager = new AdaptiveQualityManager();