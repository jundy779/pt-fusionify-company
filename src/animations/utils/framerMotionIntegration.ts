/**
 * Framer Motion Integration
 * Provides compatibility between our animation system and existing Framer Motion setup
 */

import { Variants, Transition } from 'framer-motion';
import { ANIMATION_DURATIONS, ANIMATION_DELAYS, ANIMATION_VARIANTS } from '../../constants/animations';
import { themeAdapter } from './themeAdapter';

export interface FramerMotionConfig {
  variants: Variants;
  transition: Transition;
  initial: string;
  animate: string;
  whileInView?: string;
  viewport?: { once: boolean; margin?: string };
}

export class FramerMotionIntegration {
  // Convert our animation timings to Framer Motion format
  static getTransition(speed: 'fast' | 'normal' | 'slow' = 'normal', delay: number = 0): Transition {
    return {
      duration: ANIMATION_DURATIONS[speed],
      delay: delay,
      ease: [0.4, 0, 0.2, 1], // Custom cubic-bezier for smooth animations
      type: 'tween'
    };
  }

  // Enhanced animation variants that work with our theme system
  static getEnhancedVariants(): Record<string, Variants> {
    const theme = themeAdapter.getAnimationTheme();
    
    return {
      // Existing variants with theme integration
      fadeIn: {
        hidden: { 
          opacity: 0,
          transition: { duration: theme.timing.fast / 1000 }
        },
        visible: { 
          opacity: 1,
          transition: { duration: theme.timing.normal / 1000 }
        }
      },
      
      slideUp: {
        hidden: { 
          opacity: 0, 
          y: 75,
          transition: { duration: theme.timing.fast / 1000 }
        },
        visible: { 
          opacity: 1, 
          y: 0,
          transition: { duration: theme.timing.normal / 1000 }
        }
      },
      
      slideLeft: {
        hidden: { 
          opacity: 0, 
          x: -50,
          transition: { duration: theme.timing.fast / 1000 }
        },
        visible: { 
          opacity: 1, 
          x: 0,
          transition: { duration: theme.timing.normal / 1000 }
        }
      },
      
      slideRight: {
        hidden: { 
          opacity: 0, 
          x: 50,
          transition: { duration: theme.timing.fast / 1000 }
        },
        visible: { 
          opacity: 1, 
          x: 0,
          transition: { duration: theme.timing.normal / 1000 }
        }
      },

      // New enhanced variants for particle system integration
      particleFloat: {
        hidden: { 
          opacity: 0, 
          scale: 0.8,
          y: 20,
          transition: { duration: theme.timing.fast / 1000 }
        },
        visible: { 
          opacity: theme.effects.opacity, 
          scale: 1,
          y: 0,
          transition: { 
            duration: theme.timing.slow / 1000,
            ease: 'easeOut'
          }
        },
        hover: {
          scale: 1.05,
          y: -5,
          transition: { 
            duration: theme.timing.fast / 1000,
            ease: 'easeInOut'
          }
        }
      },

      glassPanel: {
        hidden: { 
          opacity: 0, 
          scale: 0.95,
          backdropFilter: 'blur(0px)',
          transition: { duration: theme.timing.fast / 1000 }
        },
        visible: { 
          opacity: theme.effects.opacity, 
          scale: 1,
          backdropFilter: `blur(${theme.effects.blur}px)`,
          transition: { 
            duration: theme.timing.normal / 1000,
            ease: 'easeOut'
          }
        }
      },

      magneticHover: {
        rest: { 
          x: 0, 
          y: 0,
          transition: { 
            duration: theme.timing.normal / 1000,
            ease: 'easeOut'
          }
        },
        hover: { 
          x: 0, 
          y: -8,
          transition: { 
            duration: theme.timing.fast / 1000,
            ease: 'easeInOut'
          }
        }
      },

      staggerContainer: {
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: 0.1,
            delayChildren: 0.2,
            duration: theme.timing.fast / 1000
          }
        }
      },

      staggerItem: {
        hidden: { 
          opacity: 0, 
          y: 20,
          transition: { duration: theme.timing.fast / 1000 }
        },
        visible: { 
          opacity: 1, 
          y: 0,
          transition: { 
            duration: theme.timing.normal / 1000,
            ease: 'easeOut'
          }
        }
      }
    };
  }

  // Create Framer Motion config for particle system integration
  static createParticleMotionConfig(
    variant: keyof ReturnType<typeof FramerMotionIntegration.getEnhancedVariants> = 'particleFloat',
    delay: number = 0
  ): FramerMotionConfig {
    const variants = this.getEnhancedVariants();
    const theme = themeAdapter.getAnimationTheme();
    
    return {
      variants: variants[variant],
      transition: {
        duration: theme.timing.normal / 1000,
        delay: delay,
        ease: [0.4, 0, 0.2, 1]
      },
      initial: 'hidden',
      animate: 'visible',
      whileInView: 'visible',
      viewport: { once: true, margin: '-10%' }
    };
  }

  // Create glassmorphism motion config
  static createGlassMotionConfig(delay: number = 0): FramerMotionConfig {
    const variants = this.getEnhancedVariants();
    const theme = themeAdapter.getAnimationTheme();
    
    return {
      variants: variants.glassPanel,
      transition: {
        duration: theme.timing.normal / 1000,
        delay: delay,
        ease: 'easeOut'
      },
      initial: 'hidden',
      animate: 'visible'
    };
  }

  // Create stagger animation config
  static createStaggerConfig(itemCount: number = 6): {
    container: FramerMotionConfig;
    item: FramerMotionConfig;
  } {
    const variants = this.getEnhancedVariants();
    const theme = themeAdapter.getAnimationTheme();
    
    return {
      container: {
        variants: variants.staggerContainer,
        transition: {
          staggerChildren: 0.1,
          delayChildren: 0.2
        },
        initial: 'hidden',
        animate: 'visible',
        whileInView: 'visible',
        viewport: { once: true }
      },
      item: {
        variants: variants.staggerItem,
        transition: {
          duration: theme.timing.normal / 1000,
          ease: 'easeOut'
        },
        initial: 'hidden',
        animate: 'visible'
      }
    };
  }

  // Create magnetic hover effect config
  static createMagneticConfig(): FramerMotionConfig {
    const variants = this.getEnhancedVariants();
    
    return {
      variants: variants.magneticHover,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 20
      },
      initial: 'rest',
      animate: 'rest',
      whileInView: 'rest'
    };
  }

  // Compatibility with existing animation constants
  static getCompatibleVariants(): typeof ANIMATION_VARIANTS {
    return ANIMATION_VARIANTS;
  }

  static getCompatibleDurations(): typeof ANIMATION_DURATIONS {
    return ANIMATION_DURATIONS;
  }

  static getCompatibleDelays(): typeof ANIMATION_DELAYS {
    return ANIMATION_DELAYS;
  }

  // Theme-aware transition factory
  static createThemeTransition(
    type: 'spring' | 'tween' | 'inertia' = 'tween',
    speed: 'fast' | 'normal' | 'slow' = 'normal'
  ): Transition {
    const theme = themeAdapter.getAnimationTheme();
    const duration = theme.timing[speed] / 1000;

    switch (type) {
      case 'spring':
        return {
          type: 'spring',
          stiffness: speed === 'fast' ? 400 : speed === 'normal' ? 300 : 200,
          damping: speed === 'fast' ? 25 : speed === 'normal' ? 20 : 15,
          mass: 1
        };
      
      case 'tween':
        return {
          type: 'tween',
          duration: duration,
          ease: [0.4, 0, 0.2, 1]
        };
      
      case 'inertia':
        return {
          type: 'inertia',
          velocity: speed === 'fast' ? 100 : speed === 'normal' ? 50 : 25
        };
      
      default:
        return {
          type: 'tween',
          duration: duration,
          ease: 'easeOut'
        };
    }
  }

  // Subscribe to theme changes and update variants
  static subscribeToThemeChanges(callback: () => void): () => void {
    return themeAdapter.onThemeChange(() => {
      callback();
    });
  }

  // Get CSS variables for Framer Motion animations
  static getMotionCSS(): Record<string, string> {
    const theme = themeAdapter.getAnimationTheme();
    
    return {
      '--motion-duration-fast': `${theme.timing.fast}ms`,
      '--motion-duration-normal': `${theme.timing.normal}ms`,
      '--motion-duration-slow': `${theme.timing.slow}ms`,
      '--motion-ease-in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
      '--motion-ease-out': 'cubic-bezier(0, 0, 0.2, 1)',
      '--motion-ease-in': 'cubic-bezier(0.4, 0, 1, 1)',
      '--motion-spring-stiff': '300',
      '--motion-spring-damp': '20'
    };
  }

  // Apply motion CSS variables
  static applyMotionCSS(): void {
    if (typeof window !== 'undefined') {
      const css = this.getMotionCSS();
      const root = document.documentElement;
      
      Object.entries(css).forEach(([property, value]) => {
        root.style.setProperty(property, value);
      });
    }
  }
}

// Initialize motion CSS on module load
if (typeof window !== 'undefined') {
  FramerMotionIntegration.applyMotionCSS();
  
  // Update on theme changes
  themeAdapter.onThemeChange(() => {
    FramerMotionIntegration.applyMotionCSS();
  });
}

export default FramerMotionIntegration;