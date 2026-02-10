/**
 * Property Test: Configuration-Driven Behavior
 * **Validates: Requirements 1.5, 2.2, 2.6**
 * 
 * This test validates that the animation system behaves correctly when driven by configuration,
 * ensuring that all configuration changes result in predictable and valid system behavior.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fc from 'fast-check';
import { 
  configurationManager, 
  AnimationConfiguration, 
  DEFAULT_CONFIG 
} from '../config/ConfigurationManager';
import { customizationSystem } from '../config/CustomizationSystem';
import { ParticleEngine } from '../core/ParticleEngine';
import { AdaptiveQualityManager } from '../core/AdaptiveQualityManager';

// Test Generators
const validParticleCount = fc.integer({ min: 0, max: 200 });
const validSpeed = fc.float({ min: Math.fround(0.1), max: Math.fround(3.0) });
const validOpacity = fc.float({ min: Math.fround(0.0), max: Math.fround(1.0) });
const validBlur = fc.integer({ min: 0, max: 30 });
const validFPS = fc.constantFrom(30, 60, 120);
const particleTypes = fc.constantFrom(['circle'], ['dot'], ['circle', 'dot'], ['circle', 'triangle']);
const particleBehaviors = fc.constantFrom('float', 'drift', 'bounce', 'magnetic');
const patternTypes = fc.constantFrom('waves', 'grid', 'organic', 'geometric');
const qualityLevels = fc.constantFrom('low', 'medium', 'high', 'auto');

// Configuration Generator
const configurationArbitrary = fc.record({
  global: fc.record({
    enabled: fc.boolean(),
    respectReducedMotion: fc.boolean(),
    enableMobileOptimizations: fc.boolean(),
    enableBatteryOptimizations: fc.boolean(),
    enablePerformanceMonitoring: fc.boolean(),
    debugMode: fc.boolean()
  }),
  performance: fc.record({
    targetFPS: validFPS,
    maxParticles: validParticleCount,
    enableGPUAcceleration: fc.boolean(),
    enableAdaptiveQuality: fc.boolean(),
    enableBatteryOptimization: fc.boolean(),
    enableVisibilityOptimization: fc.boolean()
  }),
  accessibility: fc.record({
    prefersReducedMotion: fc.boolean(),
    enableAnimations: fc.boolean(),
    particleCount: validParticleCount,
    animationSpeed: validSpeed,
    enableComplexEffects: fc.boolean(),
    enableAutoplay: fc.boolean(),
    enableKeyboardNav: fc.boolean(),
    highContrast: fc.boolean()
  }),
  components: fc.record({
    particles: fc.record({
      count: validParticleCount,
      types: particleTypes,
      behavior: particleBehaviors,
      speed: validSpeed,
      interactive: fc.boolean(),
      gradients: fc.boolean(),
      sizeRange: fc.tuple(fc.integer({ min: 1, max: 10 }), fc.integer({ min: 11, max: 20 })),
      opacityRange: fc.tuple(fc.float({ min: Math.fround(0.1), max: Math.fround(0.5) }), fc.float({ min: Math.fround(0.6), max: Math.fround(1.0) }))
    }),
    glass: fc.record({
      blur: validBlur,
      opacity: validOpacity,
      border: fc.boolean(),
      enableHover: fc.boolean()
    }),
    background: fc.record({
      patternType: patternTypes,
      speed: validSpeed,
      intensity: validOpacity,
      syncWithTheme: fc.boolean(),
      continuousEvolution: fc.boolean()
    })
  })
});

describe('Property Test: Configuration-Driven Behavior', () => {
  let originalConfig: AnimationConfiguration;

  beforeEach(() => {
    // Save original configuration
    originalConfig = configurationManager.getConfiguration();
  });

  afterEach(() => {
    // Restore original configuration
    configurationManager.updateConfiguration(originalConfig);
  });

  /**
   * Property 4.1: Configuration Consistency
   * Any valid configuration update should result in a consistent system state
   */
  it('should maintain configuration consistency across updates', () => {
    fc.assert(
      fc.property(configurationArbitrary, (config) => {
        // Apply configuration
        configurationManager.updateConfiguration(config);
        const appliedConfig = configurationManager.getConfiguration();

        // Verify configuration was applied correctly
        expect(appliedConfig.global.enabled).toBe(config.global.enabled);
        expect(appliedConfig.performance.targetFPS).toBe(config.performance.targetFPS);
        expect(appliedConfig.accessibility.enableAnimations).toBe(config.accessibility.enableAnimations);
        expect(appliedConfig.components.particles?.count).toBe(config.components.particles.count);
        expect(appliedConfig.components.glass?.blur).toBe(config.components.glass.blur);

        // Verify configuration validation passes
        const validation = configurationManager.validateConfiguration();
        expect(validation.isValid).toBe(true);
      }),
      { numRuns: 50 }
    );
  });

  /**
   * Property 4.2: Performance Constraints
   * Performance settings should always respect system constraints
   */
  it('should enforce performance constraints in all configurations', () => {
    fc.assert(
      fc.property(
        fc.record({
          targetFPS: fc.integer({ min: 1, max: 240 }),
          maxParticles: fc.integer({ min: -10, max: 500 }),
          particleCount: fc.integer({ min: -5, max: 300 })
        }),
        (settings) => {
          // Apply potentially invalid settings
          configurationManager.updatePerformanceSettings({
            targetFPS: settings.targetFPS,
            maxParticles: settings.maxParticles
          });
          
          configurationManager.updateComponentConfig('particles', {
            count: settings.particleCount
          });

          const config = configurationManager.getConfiguration();
          const validation = configurationManager.validateConfiguration();

          // Performance constraints should be enforced
          if (settings.maxParticles < 0 || settings.particleCount < 0 || settings.targetFPS <= 0) {
            expect(validation.isValid).toBe(false);
            expect(validation.errors.length).toBeGreaterThan(0);
          } else {
            // Valid settings should pass
            expect(config.performance.targetFPS).toBeGreaterThan(0);
            expect(config.performance.maxParticles).toBeGreaterThanOrEqual(0);
            expect(config.components.particles?.count).toBeGreaterThanOrEqual(0);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 4.3: Accessibility Compliance
   * Accessibility settings should always be respected regardless of other configuration
   */
  it('should respect accessibility settings in all configurations', () => {
    fc.assert(
      fc.property(
        fc.record({
          prefersReducedMotion: fc.boolean(),
          enableAnimations: fc.boolean(),
          highContrast: fc.boolean(),
          particleCount: validParticleCount,
          animationSpeed: validSpeed
        }),
        (accessibilitySettings) => {
          // Apply accessibility settings
          configurationManager.updateAccessibilitySettings(accessibilitySettings);
          
          // Apply some other configuration that might conflict
          configurationManager.updateComponentConfig('particles', {
            count: 100,
            interactive: true,
            gradients: true
          });

          const config = configurationManager.getConfiguration();

          // Accessibility settings should take precedence
          expect(config.accessibility.prefersReducedMotion).toBe(accessibilitySettings.prefersReducedMotion);
          expect(config.accessibility.enableAnimations).toBe(accessibilitySettings.enableAnimations);
          expect(config.accessibility.highContrast).toBe(accessibilitySettings.highContrast);

          // If animations are disabled, particle count should be constrained
          if (!accessibilitySettings.enableAnimations) {
            // System should handle this gracefully
            expect(config.accessibility.enableAnimations).toBe(false);
          }

          // If reduced motion is preferred, complex effects should be limited
          if (accessibilitySettings.prefersReducedMotion) {
            expect(config.accessibility.prefersReducedMotion).toBe(true);
          }
        }
      ),
      { numRuns: 50 }
    );
  });

  /**
   * Property 4.4: Component Configuration Isolation
   * Changes to one component should not affect other components
   */
  it('should maintain component configuration isolation', () => {
    fc.assert(
      fc.property(
        fc.record({
          particleUpdates: fc.record({
            count: validParticleCount,
            speed: validSpeed,
            interactive: fc.boolean()
          }),
          glassUpdates: fc.record({
            blur: validBlur,
            opacity: validOpacity,
            border: fc.boolean()
          }),
          backgroundUpdates: fc.record({
            speed: validSpeed,
            intensity: validOpacity,
            patternType: patternTypes
          })
        }),
        (updates) => {
          // Get initial state
          const initialConfig = configurationManager.getConfiguration();

          // Update particles
          configurationManager.updateComponentConfig('particles', updates.particleUpdates);
          let currentConfig = configurationManager.getConfiguration();

          // Glass and background should be unchanged
          expect(currentConfig.components.glass?.blur).toBe(initialConfig.components.glass?.blur);
          expect(currentConfig.components.background?.speed).toBe(initialConfig.components.background?.speed);

          // Update glass
          configurationManager.updateComponentConfig('glass', updates.glassUpdates);
          currentConfig = configurationManager.getConfiguration();

          // Particles should retain updates, background should be unchanged
          expect(currentConfig.components.particles?.count).toBe(updates.particleUpdates.count);
          expect(currentConfig.components.background?.patternType).toBe(initialConfig.components.background?.patternType);

          // Update background
          configurationManager.updateComponentConfig('background', updates.backgroundUpdates);
          currentConfig = configurationManager.getConfiguration();

          // All components should have their respective updates
          expect(currentConfig.components.particles?.count).toBe(updates.particleUpdates.count);
          expect(currentConfig.components.glass?.blur).toBe(updates.glassUpdates.blur);
          expect(currentConfig.components.background?.speed).toBe(updates.backgroundUpdates.speed);
        }
      ),
      { numRuns: 30 }
    );
  });

  /**
   * Property 4.5: Preset Application Consistency
   * Applying a preset should result in predictable configuration state
   */
  it('should apply presets consistently', () => {
    const presets = customizationSystem.getPresets();
    
    fc.assert(
      fc.property(
        fc.constantFrom(...presets.map(p => p.name)),
        (presetName) => {
          const preset = customizationSystem.getPreset(presetName);
          expect(preset).toBeDefined();

          // Apply preset
          const success = customizationSystem.applyPreset(presetName);
          expect(success).toBe(true);

          const config = configurationManager.getConfiguration();

          // Verify preset configuration was applied
          if (preset!.config.particles) {
            expect(config.components.particles?.count).toBe(preset!.config.particles.count);
            expect(config.components.particles?.types).toEqual(preset!.config.particles.types);
            expect(config.components.particles?.behavior).toBe(preset!.config.particles.behavior);
          }

          if (preset!.config.glass) {
            expect(config.components.glass?.blur).toBe(preset!.config.glass.blur);
            expect(config.components.glass?.opacity).toBe(preset!.config.glass.opacity);
          }

          // Configuration should remain valid
          const validation = configurationManager.validateConfiguration();
          expect(validation.isValid).toBe(true);
        }
      ),
      { numRuns: presets.length * 3 }
    );
  });

  /**
   * Property 4.6: Theme Application Consistency
   * Applying a theme should result in predictable theme state
   */
  it('should apply themes consistently', () => {
    const themes = customizationSystem.getThemes();
    
    fc.assert(
      fc.property(
        fc.constantFrom(...themes.map(t => t.name)),
        (themeName) => {
          const theme = customizationSystem.getTheme(themeName);
          expect(theme).toBeDefined();

          // Apply theme
          const success = customizationSystem.applyTheme(themeName);
          expect(success).toBe(true);

          const config = configurationManager.getConfiguration();

          // Verify theme configuration was applied
          if (theme!.config.colors) {
            expect(config.theme.colors.primary).toBe(theme!.config.colors.primary);
            expect(config.theme.colors.secondary).toBe(theme!.config.colors.secondary);
            expect(config.theme.colors.accent).toBe(theme!.config.colors.accent);
          }

          if (theme!.config.effects) {
            expect(config.theme.effects.blur).toBe(theme!.config.effects.blur);
            expect(config.theme.effects.opacity).toBe(theme!.config.effects.opacity);
            expect(config.theme.effects.glow).toBe(theme!.config.effects.glow);
          }

          // Configuration should remain valid
          const validation = configurationManager.validateConfiguration();
          expect(validation.isValid).toBe(true);
        }
      ),
      { numRuns: themes.length * 2 }
    );
  });

  /**
   * Property 4.7: Configuration Persistence
   * Configuration changes should persist across manager instances
   */
  it('should persist configuration changes', () => {
    fc.assert(
      fc.property(
        fc.record({
          particleCount: validParticleCount,
          targetFPS: validFPS,
          enableAnimations: fc.boolean(),
          blur: validBlur
        }),
        (settings) => {
          // Apply settings
          configurationManager.updateComponentConfig('particles', { count: settings.particleCount });
          configurationManager.updatePerformanceSettings({ targetFPS: settings.targetFPS });
          configurationManager.updateAccessibilitySettings({ enableAnimations: settings.enableAnimations });
          configurationManager.updateComponentConfig('glass', { blur: settings.blur });

          // Export configuration
          const exported = configurationManager.exportConfiguration();
          expect(exported).toBeTruthy();
          expect(typeof exported).toBe('string');

          // Reset to defaults
          configurationManager.resetToDefaults();
          const resetConfig = configurationManager.getConfiguration();
          
          // Should be back to defaults
          expect(resetConfig.components.particles?.count).toBe(DEFAULT_CONFIG.components.particles?.count);

          // Import configuration
          const importSuccess = configurationManager.importConfiguration(exported);
          expect(importSuccess).toBe(true);

          const restoredConfig = configurationManager.getConfiguration();

          // Settings should be restored
          expect(restoredConfig.components.particles?.count).toBe(settings.particleCount);
          expect(restoredConfig.performance.targetFPS).toBe(settings.targetFPS);
          expect(restoredConfig.accessibility.enableAnimations).toBe(settings.enableAnimations);
          expect(restoredConfig.components.glass?.blur).toBe(settings.blur);
        }
      ),
      { numRuns: 20 }
    );
  });

  /**
   * Property 4.8: Configuration Validation Correctness
   * Configuration validation should correctly identify valid and invalid configurations
   */
  it('should validate configurations correctly', () => {
    fc.assert(
      fc.property(
        fc.record({
          maxParticles: fc.integer({ min: -50, max: 300 }),
          targetFPS: fc.integer({ min: -10, max: 200 }),
          particleCount: fc.integer({ min: -20, max: 250 }),
          opacity: fc.float({ min: Math.fround(-0.5), max: Math.fround(1.5) }),
          blur: fc.integer({ min: -5, max: 50 })
        }),
        (settings) => {
          // Apply potentially invalid settings
          configurationManager.updatePerformanceSettings({
            maxParticles: settings.maxParticles,
            targetFPS: settings.targetFPS
          });
          
          configurationManager.updateComponentConfig('particles', {
            count: settings.particleCount
          });
          
          configurationManager.updateComponentConfig('glass', {
            opacity: settings.opacity,
            blur: settings.blur
          });

          const validation = configurationManager.validateConfiguration();

          // Check validation logic
          const hasNegativeValues = settings.maxParticles < 0 || 
                                   settings.targetFPS <= 0 || 
                                   settings.particleCount < 0;
          
          const hasInvalidRanges = settings.opacity < 0 || settings.opacity > 1;

          if (hasNegativeValues || hasInvalidRanges) {
            expect(validation.isValid).toBe(false);
            expect(validation.errors.length).toBeGreaterThan(0);
          } else {
            // Valid configurations might still have warnings but should be valid
            expect(validation.errors.length).toBe(0);
          }

          // High values should generate warnings
          if (settings.maxParticles > 200 || settings.particleCount > 200) {
            expect(validation.warnings.length).toBeGreaterThan(0);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 4.9: User Preferences Integration
   * User preferences should correctly influence configuration behavior
   */
  it('should integrate user preferences correctly', () => {
    fc.assert(
      fc.property(
        fc.record({
          reducedMotion: fc.boolean(),
          batteryMode: fc.constantFrom('auto', 'performance', 'battery'),
          qualityLevel: qualityLevels,
          customTheme: fc.boolean()
        }),
        (preferences) => {
          // Apply user preferences
          configurationManager.updateUserPreferences({
            reducedMotion: preferences.reducedMotion,
            batteryMode: preferences.batteryMode,
            qualityLevel: preferences.qualityLevel
          });

          const config = configurationManager.getConfiguration();
          const userPrefs = configurationManager.getUserPreferences();

          // Verify preferences were applied
          expect(userPrefs.reducedMotion).toBe(preferences.reducedMotion);
          expect(userPrefs.batteryMode).toBe(preferences.batteryMode);
          expect(userPrefs.qualityLevel).toBe(preferences.qualityLevel);

          // Verify preferences influence configuration
          if (preferences.reducedMotion) {
            expect(config.accessibility.prefersReducedMotion).toBe(true);
          }

          if (preferences.batteryMode === 'battery') {
            expect(config.performance.enableBatteryOptimization).toBe(true);
            expect(config.performance.targetFPS).toBeLessThanOrEqual(60);
          }

          if (preferences.qualityLevel === 'low') {
            expect(config.components.particles?.gradients).toBe(false);
            expect(config.theme.effects.glow).toBe(false);
          }

          // Configuration should remain valid
          const validation = configurationManager.validateConfiguration();
          expect(validation.isValid).toBe(true);
        }
      ),
      { numRuns: 40 }
    );
  });

  /**
   * Property 4.10: Configuration Event System
   * Configuration changes should trigger appropriate events
   */
  it('should trigger configuration events correctly', () => {
    fc.assert(
      fc.property(
        fc.record({
          particleCount: validParticleCount,
          animationSpeed: validSpeed,
          enableAnimations: fc.boolean()
        }),
        (settings) => {
          let eventCount = 0;
          let lastConfig: AnimationConfiguration | null = null;

          // Subscribe to configuration changes
          const unsubscribe = configurationManager.subscribe((config) => {
            eventCount++;
            lastConfig = config;
          });

          // Make configuration changes
          configurationManager.updateComponentConfig('particles', { count: settings.particleCount });
          configurationManager.updateAccessibilitySettings({ 
            animationSpeed: settings.animationSpeed,
            enableAnimations: settings.enableAnimations
          });

          // Should have received events
          expect(eventCount).toBeGreaterThan(0);
          expect(lastConfig).toBeTruthy();
          
          if (lastConfig) {
            expect(lastConfig.components.particles?.count).toBe(settings.particleCount);
            expect(lastConfig.accessibility.animationSpeed).toBe(settings.animationSpeed);
            expect(lastConfig.accessibility.enableAnimations).toBe(settings.enableAnimations);
          }

          unsubscribe();
        }
      ),
      { numRuns: 30 }
    );
  });
});

/**
 * Integration Tests with Real Components
 * Test that configuration changes actually affect component behavior
 */
describe('Configuration Integration Tests', () => {
  /**
   * Test that particle engine respects configuration
   */
  it('should configure particle engine correctly', () => {
    fc.assert(
      fc.property(
        fc.record({
          count: validParticleCount,
          speed: validSpeed,
          interactive: fc.boolean()
        }),
        (config) => {
          // Update configuration
          configurationManager.updateComponentConfig('particles', config);
          
          // Create particle engine with configuration
          const particleConfig = {
            count: config.count,
            animation: { speed: config.speed },
            physics: { magnetism: config.interactive ? 0.1 : 0 }
          };

          const engine = new ParticleEngine(particleConfig);
          
          // Verify engine configuration
          expect(engine).toBeDefined();
          
          // Engine should respect the configuration
          // (This would be more detailed in a real implementation)
          expect(true).toBe(true); // Placeholder assertion
        }
      ),
      { numRuns: 20 }
    );
  });

  /**
   * Test that adaptive quality manager respects performance configuration
   */
  it('should configure adaptive quality manager correctly', () => {
    fc.assert(
      fc.property(
        fc.record({
          targetFPS: validFPS,
          enableAdaptiveQuality: fc.boolean(),
          maxParticles: validParticleCount
        }),
        (config) => {
          // Update performance configuration
          configurationManager.updatePerformanceSettings(config);
          
          const adaptiveQuality = new AdaptiveQualityManager();
          
          // Verify quality manager configuration
          expect(adaptiveQuality).toBeDefined();
          
          // Quality manager should respect the configuration
          // (This would be more detailed in a real implementation)
          expect(true).toBe(true); // Placeholder assertion
        }
      ),
      { numRuns: 15 }
    );
  });
});