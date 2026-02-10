import { AnimationConfig } from '../types';
import { deviceDetector } from '../utils/deviceDetection';

class AnimationConfigManager {
  private config: AnimationConfig;
  private listeners: ((config: AnimationConfig) => void)[] = [];

  constructor() {
    // Get device-specific recommendations
    const deviceSettings = deviceDetector.getRecommendedSettings();
    
    this.config = {
      performance: {
        targetFPS: deviceSettings.targetFPS,
        maxParticles: deviceSettings.maxParticles,
        enableHardwareAcceleration: true,
        adaptiveQuality: true
      },
      accessibility: {
        respectReducedMotion: true,
        provideFallbacks: true,
        enableManualControls: true
      },
      theme: {
        adaptToTheme: true,
        transitionDuration: 300
      }
    };

    // Check for reduced motion preference
    this.checkReducedMotionPreference();
  }

  private checkReducedMotionPreference() {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      
      if (prefersReducedMotion && this.config.accessibility.respectReducedMotion) {
        // Reduce animation intensity for users who prefer reduced motion
        this.config.performance.maxParticles = Math.min(5, this.config.performance.maxParticles);
        this.config.theme.transitionDuration = 150; // Faster transitions
      }

      // Listen for changes in motion preference
      window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
        if (e.matches && this.config.accessibility.respectReducedMotion) {
          this.updateConfig({
            performance: {
              ...this.config.performance,
              maxParticles: Math.min(5, this.config.performance.maxParticles)
            },
            theme: {
              ...this.config.theme,
              transitionDuration: 150
            }
          });
        } else {
          // Restore normal settings
          const deviceSettings = deviceDetector.getRecommendedSettings();
          this.updateConfig({
            performance: {
              ...this.config.performance,
              maxParticles: deviceSettings.maxParticles
            },
            theme: {
              ...this.config.theme,
              transitionDuration: 300
            }
          });
        }
      });
    }
  }

  getConfig(): AnimationConfig {
    return { ...this.config };
  }

  updateConfig(updates: Partial<AnimationConfig>) {
    this.config = {
      ...this.config,
      ...updates,
      performance: {
        ...this.config.performance,
        ...(updates.performance || {})
      },
      accessibility: {
        ...this.config.accessibility,
        ...(updates.accessibility || {})
      },
      theme: {
        ...this.config.theme,
        ...(updates.theme || {})
      }
    };

    // Notify listeners
    this.listeners.forEach(listener => listener(this.config));
  }

  // Subscribe to config changes
  onConfigChange(callback: (config: AnimationConfig) => void) {
    this.listeners.push(callback);
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Preset configurations
  getPreset(preset: 'performance' | 'quality' | 'accessibility'): Partial<AnimationConfig> {
    const deviceSettings = deviceDetector.getRecommendedSettings();
    
    switch (preset) {
      case 'performance':
        return {
          performance: {
            targetFPS: 30,
            maxParticles: Math.min(15, deviceSettings.maxParticles),
            enableHardwareAcceleration: true,
            adaptiveQuality: true
          }
        };
      
      case 'quality':
        return {
          performance: {
            targetFPS: 60,
            maxParticles: Math.max(50, deviceSettings.maxParticles),
            enableHardwareAcceleration: true,
            adaptiveQuality: false
          }
        };
      
      case 'accessibility':
        return {
          performance: {
            targetFPS: 30,
            maxParticles: 5,
            enableHardwareAcceleration: false,
            adaptiveQuality: true
          },
          accessibility: {
            respectReducedMotion: true,
            provideFallbacks: true,
            enableManualControls: true
          },
          theme: {
            adaptToTheme: true,
            transitionDuration: 150
          }
        };
      
      default:
        return {};
    }
  }

  applyPreset(preset: 'performance' | 'quality' | 'accessibility') {
    const presetConfig = this.getPreset(preset);
    this.updateConfig(presetConfig);
  }

  // Auto-adjust based on performance
  autoAdjustForPerformance(fps: number, droppedFrames: number) {
    if (!this.config.performance.adaptiveQuality) return;

    const currentMaxParticles = this.config.performance.maxParticles;
    
    if (fps < 25 || droppedFrames > 20) {
      // Reduce quality
      const newMaxParticles = Math.max(5, Math.floor(currentMaxParticles * 0.7));
      this.updateConfig({
        performance: {
          ...this.config.performance,
          maxParticles: newMaxParticles,
          targetFPS: Math.max(30, this.config.performance.targetFPS)
        }
      });
    } else if (fps > 55 && droppedFrames < 3) {
      // Increase quality (but don't exceed device recommendations)
      const deviceSettings = deviceDetector.getRecommendedSettings();
      const newMaxParticles = Math.min(
        deviceSettings.maxParticles,
        Math.floor(currentMaxParticles * 1.2)
      );
      
      if (newMaxParticles > currentMaxParticles) {
        this.updateConfig({
          performance: {
            ...this.config.performance,
            maxParticles: newMaxParticles
          }
        });
      }
    }
  }
}

export const animationConfig = new AnimationConfigManager();