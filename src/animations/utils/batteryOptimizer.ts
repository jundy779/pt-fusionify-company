/**
 * Battery Optimizer for Mobile Devices
 * Manages animation performance based on battery status and power saving modes
 */

export interface BatteryStatus {
  charging: boolean;
  level: number;
  chargingTime: number;
  dischargingTime: number;
}

export interface PowerSavingSettings {
  enableAnimations: boolean;
  maxParticles: number;
  targetFPS: number;
  enableComplexEffects: boolean;
  enableBackgroundPatterns: boolean;
  pauseWhenHidden: boolean;
  reducedQuality: boolean;
}

export class BatteryOptimizer {
  private batteryAPI: any = null;
  private listeners: Set<(settings: PowerSavingSettings) => void> = new Set();
  private currentSettings: PowerSavingSettings;
  private visibilityTimeout: number | null = null;
  private isPageVisible = true;
  private batteryCheckInterval: number | null = null;

  constructor() {
    this.currentSettings = this.getDefaultSettings();
    this.initializeBatteryAPI();
    this.setupVisibilityListener();
    this.setupReducedMotionListener();
  }

  private getDefaultSettings(): PowerSavingSettings {
    return {
      enableAnimations: true,
      maxParticles: 50,
      targetFPS: 60,
      enableComplexEffects: true,
      enableBackgroundPatterns: true,
      pauseWhenHidden: true,
      reducedQuality: false
    };
  }

  private async initializeBatteryAPI(): Promise<void> {
    try {
      // Try to get battery API (deprecated but still available in some browsers)
      if ('getBattery' in navigator) {
        this.batteryAPI = await (navigator as any).getBattery();
        this.setupBatteryListeners();
        this.updateSettingsBasedOnBattery();
      } else if ('battery' in navigator) {
        this.batteryAPI = (navigator as any).battery;
        this.setupBatteryListeners();
        this.updateSettingsBasedOnBattery();
      } else {
        // Fallback: Use reduced motion as battery saver indicator
        this.setupFallbackBatteryDetection();
      }
    } catch (error) {
      console.warn('Battery API not available, using fallback detection');
      this.setupFallbackBatteryDetection();
    }
  }

  private setupBatteryListeners(): void {
    if (!this.batteryAPI) return;

    const updateSettings = () => this.updateSettingsBasedOnBattery();

    this.batteryAPI.addEventListener('chargingchange', updateSettings);
    this.batteryAPI.addEventListener('levelchange', updateSettings);
    this.batteryAPI.addEventListener('chargingtimechange', updateSettings);
    this.batteryAPI.addEventListener('dischargingtimechange', updateSettings);
  }

  private setupFallbackBatteryDetection(): void {
    // Use performance and system indicators as battery saver detection
    this.batteryCheckInterval = window.setInterval(() => {
      this.updateSettingsBasedOnSystemIndicators();
    }, 30000); // Check every 30 seconds
  }

  private setupVisibilityListener(): void {
    const handleVisibilityChange = () => {
      this.isPageVisible = !document.hidden;
      
      if (document.hidden) {
        // Page hidden - start timer for pausing animations
        if (this.currentSettings.pauseWhenHidden) {
          this.visibilityTimeout = window.setTimeout(() => {
            this.updateSettings({
              enableAnimations: false,
              enableBackgroundPatterns: false
            });
          }, 5000); // Pause after 5 seconds
        }
      } else {
        // Page visible - resume animations
        if (this.visibilityTimeout) {
          clearTimeout(this.visibilityTimeout);
          this.visibilityTimeout = null;
        }
        
        // Restore settings based on current battery status
        this.updateSettingsBasedOnBattery();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  private setupReducedMotionListener(): void {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      
      const handleChange = () => {
        if (mediaQuery.matches) {
          // User prefers reduced motion - apply conservative settings
          this.updateSettings({
            enableAnimations: false,
            maxParticles: 0,
            targetFPS: 30,
            enableComplexEffects: false,
            enableBackgroundPatterns: false,
            reducedQuality: true
          });
        } else {
          // Restore normal settings
          this.updateSettingsBasedOnBattery();
        }
      };

      mediaQuery.addEventListener('change', handleChange);
      handleChange(); // Initial check
    }
  }

  private updateSettingsBasedOnBattery(): void {
    if (!this.isPageVisible) return; // Don't update if page is hidden

    const batteryStatus = this.getBatteryStatus();
    const newSettings = this.calculateOptimalSettings(batteryStatus);
    
    this.updateSettings(newSettings);
  }

  private updateSettingsBasedOnSystemIndicators(): void {
    if (!this.isPageVisible) return;

    // Use system performance indicators as battery status proxy
    const performanceLevel = this.estimatePerformanceLevel();
    const newSettings = this.calculateSettingsFromPerformance(performanceLevel);
    
    this.updateSettings(newSettings);
  }

  private getBatteryStatus(): BatteryStatus | null {
    if (!this.batteryAPI) return null;

    return {
      charging: this.batteryAPI.charging || false,
      level: this.batteryAPI.level || 1,
      chargingTime: this.batteryAPI.chargingTime || Infinity,
      dischargingTime: this.batteryAPI.dischargingTime || Infinity
    };
  }

  private estimatePerformanceLevel(): 'low' | 'medium' | 'high' {
    // Estimate performance based on available system information
    const cores = navigator.hardwareConcurrency || 2;
    const memory = (navigator as any).deviceMemory || 4;
    const connection = (navigator as any).connection;
    
    let score = 0;
    
    // CPU cores
    if (cores >= 8) score += 3;
    else if (cores >= 4) score += 2;
    else score += 1;
    
    // Memory
    if (memory >= 8) score += 3;
    else if (memory >= 4) score += 2;
    else score += 1;
    
    // Network connection (affects battery usage)
    if (connection) {
      if (connection.effectiveType === '4g') score += 2;
      else if (connection.effectiveType === '3g') score += 1;
      else score += 0;
    }
    
    if (score >= 7) return 'high';
    if (score >= 4) return 'medium';
    return 'low';
  }

  private calculateOptimalSettings(batteryStatus: BatteryStatus | null): PowerSavingSettings {
    const baseSettings = this.getDefaultSettings();
    
    if (!batteryStatus) {
      // No battery info - use conservative settings for mobile
      return {
        ...baseSettings,
        maxParticles: 25,
        targetFPS: 60,
        enableComplexEffects: true
      };
    }

    const { charging, level } = batteryStatus;
    
    // If charging, use normal settings
    if (charging) {
      return baseSettings;
    }
    
    // Battery level based optimization
    if (level > 0.5) {
      // Good battery level
      return {
        ...baseSettings,
        maxParticles: 40,
        targetFPS: 60
      };
    } else if (level > 0.2) {
      // Medium battery level - reduce effects
      return {
        ...baseSettings,
        maxParticles: 20,
        targetFPS: 45,
        enableComplexEffects: false,
        enableBackgroundPatterns: false
      };
    } else {
      // Low battery - minimal effects
      return {
        ...baseSettings,
        enableAnimations: false,
        maxParticles: 0,
        targetFPS: 30,
        enableComplexEffects: false,
        enableBackgroundPatterns: false,
        reducedQuality: true
      };
    }
  }

  private calculateSettingsFromPerformance(performanceLevel: 'low' | 'medium' | 'high'): PowerSavingSettings {
    const baseSettings = this.getDefaultSettings();
    
    switch (performanceLevel) {
      case 'high':
        return baseSettings;
      
      case 'medium':
        return {
          ...baseSettings,
          maxParticles: 30,
          targetFPS: 60,
          enableComplexEffects: true
        };
      
      case 'low':
        return {
          ...baseSettings,
          maxParticles: 15,
          targetFPS: 30,
          enableComplexEffects: false,
          enableBackgroundPatterns: false,
          reducedQuality: true
        };
    }
  }

  private updateSettings(newSettings: Partial<PowerSavingSettings>): void {
    const updatedSettings = { ...this.currentSettings, ...newSettings };
    
    // Only notify if settings actually changed
    if (JSON.stringify(updatedSettings) !== JSON.stringify(this.currentSettings)) {
      this.currentSettings = updatedSettings;
      this.notifyListeners();
    }
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener(this.currentSettings);
      } catch (error) {
        console.warn('Error in battery optimizer listener:', error);
      }
    });
  }

  // Public API
  public getCurrentSettings(): PowerSavingSettings {
    return { ...this.currentSettings };
  }

  public subscribe(listener: (settings: PowerSavingSettings) => void): () => void {
    this.listeners.add(listener);
    
    // Immediately call with current settings
    listener(this.currentSettings);
    
    return () => {
      this.listeners.delete(listener);
    };
  }

  public isLowPowerMode(): boolean {
    const batteryStatus = this.getBatteryStatus();
    
    if (batteryStatus) {
      return !batteryStatus.charging && batteryStatus.level < 0.2;
    }
    
    // Fallback: check for reduced motion preference
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    
    return false;
  }

  public getPageVisibility(): boolean {
    return this.isPageVisible;
  }

  public forceLowPowerMode(enable: boolean): void {
    if (enable) {
      this.updateSettings({
        enableAnimations: false,
        maxParticles: 0,
        targetFPS: 30,
        enableComplexEffects: false,
        enableBackgroundPatterns: false,
        reducedQuality: true
      });
    } else {
      this.updateSettingsBasedOnBattery();
    }
  }

  public destroy(): void {
    // Cleanup listeners
    this.listeners.clear();
    
    if (this.visibilityTimeout) {
      clearTimeout(this.visibilityTimeout);
    }
    
    if (this.batteryCheckInterval) {
      clearInterval(this.batteryCheckInterval);
    }
    
    // Remove battery listeners
    if (this.batteryAPI) {
      try {
        this.batteryAPI.removeEventListener('chargingchange', () => {});
        this.batteryAPI.removeEventListener('levelchange', () => {});
        this.batteryAPI.removeEventListener('chargingtimechange', () => {});
        this.batteryAPI.removeEventListener('dischargingtimechange', () => {});
      } catch (error) {
        // Ignore cleanup errors
      }
    }
  }
}

// Global instance
export const batteryOptimizer = new BatteryOptimizer();

// React hook for using battery optimizer
export function useBatteryOptimizer() {
  const [settings, setSettings] = React.useState(() => batteryOptimizer.getCurrentSettings());

  React.useEffect(() => {
    const unsubscribe = batteryOptimizer.subscribe(setSettings);
    return unsubscribe;
  }, []);

  return {
    settings,
    isLowPowerMode: batteryOptimizer.isLowPowerMode(),
    isPageVisible: batteryOptimizer.getPageVisibility(),
    forceLowPowerMode: batteryOptimizer.forceLowPowerMode.bind(batteryOptimizer)
  };
}

// Add React import for the hook
import React from 'react';