/**
 * CSS Animation Fallbacks
 * Provides CSS-based animations as fallbacks for JavaScript animations
 * Better for battery life and performance on mobile devices
 */

export interface CSSAnimationConfig {
  duration: number;
  easing: string;
  delay?: number;
  iterationCount?: number | 'infinite';
  direction?: 'normal' | 'reverse' | 'alternate' | 'alternate-reverse';
  fillMode?: 'none' | 'forwards' | 'backwards' | 'both';
}

export class CSSAnimationFallbacks {
  private styleSheet: CSSStyleSheet | null = null;
  private animationRules: Map<string, string> = new Map();
  private injectedStyles: Set<string> = new Set();

  constructor() {
    this.createStyleSheet();
    this.injectBaseAnimations();
  }

  private createStyleSheet(): void {
    try {
      // Create a new style element
      const style = document.createElement('style');
      style.setAttribute('data-css-animations', 'true');
      document.head.appendChild(style);
      
      this.styleSheet = style.sheet as CSSStyleSheet;
    } catch (error) {
      console.warn('Could not create CSS animation stylesheet:', error);
    }
  }

  private injectBaseAnimations(): void {
    const baseAnimations = {
      // Particle-like animations
      'css-float': `
        @keyframes css-float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          25% { transform: translateY(-10px) rotate(90deg); }
          50% { transform: translateY(-5px) rotate(180deg); }
          75% { transform: translateY(-15px) rotate(270deg); }
        }
      `,
      
      'css-drift': `
        @keyframes css-drift {
          0% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(10px, -5px) scale(1.1); }
          50% { transform: translate(-5px, -10px) scale(0.9); }
          75% { transform: translate(-10px, 5px) scale(1.05); }
          100% { transform: translate(0, 0) scale(1); }
        }
      `,
      
      'css-pulse': `
        @keyframes css-pulse {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.2); }
        }
      `,
      
      'css-orbit': `
        @keyframes css-orbit {
          0% { transform: rotate(0deg) translateX(20px) rotate(0deg); }
          100% { transform: rotate(360deg) translateX(20px) rotate(-360deg); }
        }
      `,
      
      // Background pattern animations
      'css-wave': `
        @keyframes css-wave {
          0%, 100% { transform: translateX(0) scaleY(1); }
          25% { transform: translateX(-10px) scaleY(1.1); }
          50% { transform: translateX(0) scaleY(0.9); }
          75% { transform: translateX(10px) scaleY(1.05); }
        }
      `,
      
      'css-gradient-shift': `
        @keyframes css-gradient-shift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `,
      
      // Interactive animations
      'css-magnetic': `
        @keyframes css-magnetic {
          0% { transform: translate(0, 0); }
          100% { transform: translate(var(--magnetic-x, 0), var(--magnetic-y, 0)); }
        }
      `,
      
      'css-glow': `
        @keyframes css-glow {
          0%, 100% { box-shadow: 0 0 5px rgba(59, 130, 246, 0.3); }
          50% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.6), 0 0 30px rgba(59, 130, 246, 0.4); }
        }
      `,
      
      // Scroll animations
      'css-fade-in': `
        @keyframes css-fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `,
      
      'css-slide-left': `
        @keyframes css-slide-left {
          from { opacity: 0; transform: translateX(-50px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `,
      
      'css-slide-right': `
        @keyframes css-slide-right {
          from { opacity: 0; transform: translateX(50px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `,
      
      'css-scale-in': `
        @keyframes css-scale-in {
          from { opacity: 0; transform: scale(0.8); }
          to { opacity: 1; transform: scale(1); }
        }
      `
    };

    Object.entries(baseAnimations).forEach(([name, keyframes]) => {
      this.injectKeyframes(name, keyframes);
    });
  }

  private injectKeyframes(name: string, keyframes: string): void {
    if (!this.styleSheet || this.injectedStyles.has(name)) return;

    try {
      this.styleSheet.insertRule(keyframes);
      this.injectedStyles.add(name);
    } catch (error) {
      console.warn(`Could not inject keyframes for ${name}:`, error);
    }
  }

  // Create CSS particle system
  public createCSSParticleSystem(
    container: HTMLElement,
    count: number,
    config: Partial<CSSAnimationConfig> = {}
  ): HTMLElement[] {
    const particles: HTMLElement[] = [];
    const defaultConfig: CSSAnimationConfig = {
      duration: 4000,
      easing: 'ease-in-out',
      iterationCount: 'infinite',
      direction: 'alternate',
      ...config
    };

    for (let i = 0; i < count; i++) {
      const particle = document.createElement('div');
      particle.className = 'css-particle';
      
      // Random positioning
      const x = Math.random() * 100;
      const y = Math.random() * 100;
      const size = 2 + Math.random() * 6;
      const delay = Math.random() * 2000;
      
      // Particle styles
      Object.assign(particle.style, {
        position: 'absolute',
        left: `${x}%`,
        top: `${y}%`,
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        backgroundColor: `hsl(${200 + Math.random() * 60}, 70%, 60%)`,
        opacity: '0.6',
        pointerEvents: 'none',
        animation: `css-float ${defaultConfig.duration + Math.random() * 2000}ms ${defaultConfig.easing} ${delay}ms ${defaultConfig.iterationCount}`,
        transform: 'translate3d(0, 0, 0)', // Hardware acceleration
        willChange: 'transform'
      });
      
      container.appendChild(particle);
      particles.push(particle);
    }

    return particles;
  }

  // Create CSS background pattern
  public createCSSBackgroundPattern(
    element: HTMLElement,
    pattern: 'waves' | 'gradient' | 'dots',
    config: Partial<CSSAnimationConfig> = {}
  ): void {
    const defaultConfig: CSSAnimationConfig = {
      duration: 8000,
      easing: 'ease-in-out',
      iterationCount: 'infinite',
      ...config
    };

    switch (pattern) {
      case 'waves':
        Object.assign(element.style, {
          background: `
            linear-gradient(45deg, 
              rgba(59, 130, 246, 0.1) 0%, 
              rgba(147, 51, 234, 0.1) 50%, 
              rgba(236, 72, 153, 0.1) 100%
            )
          `,
          backgroundSize: '400% 400%',
          animation: `css-gradient-shift ${defaultConfig.duration}ms ${defaultConfig.easing} ${defaultConfig.iterationCount}`
        });
        break;
        
      case 'gradient':
        Object.assign(element.style, {
          background: `
            radial-gradient(circle at 20% 80%, rgba(59, 130, 246, 0.2) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(147, 51, 234, 0.2) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(236, 72, 153, 0.2) 0%, transparent 50%)
          `,
          backgroundSize: '100% 100%, 100% 100%, 100% 100%',
          animation: `css-wave ${defaultConfig.duration}ms ${defaultConfig.easing} ${defaultConfig.iterationCount}`
        });
        break;
        
      case 'dots':
        Object.assign(element.style, {
          background: `
            radial-gradient(circle, rgba(59, 130, 246, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
          animation: `css-drift ${defaultConfig.duration}ms ${defaultConfig.easing} ${defaultConfig.iterationCount}`
        });
        break;
    }
  }

  // Apply CSS-based interactive effects
  public applyCSSInteractiveEffect(
    element: HTMLElement,
    effect: 'magnetic' | 'glow' | 'scale',
    config: Partial<CSSAnimationConfig> = {}
  ): void {
    const defaultConfig: CSSAnimationConfig = {
      duration: 300,
      easing: 'ease-out',
      fillMode: 'forwards',
      ...config
    };

    // Add base styles for hardware acceleration
    Object.assign(element.style, {
      transform: 'translate3d(0, 0, 0)',
      willChange: 'transform',
      transition: `all ${defaultConfig.duration}ms ${defaultConfig.easing}`
    });

    switch (effect) {
      case 'magnetic':
        element.addEventListener('mouseenter', () => {
          element.style.animation = `css-magnetic ${defaultConfig.duration}ms ${defaultConfig.easing} ${defaultConfig.fillMode}`;
        });
        element.addEventListener('mouseleave', () => {
          element.style.animation = '';
          element.style.transform = 'translate3d(0, 0, 0)';
        });
        break;
        
      case 'glow':
        element.addEventListener('mouseenter', () => {
          element.style.animation = `css-glow ${defaultConfig.duration * 2}ms ${defaultConfig.easing} infinite`;
        });
        element.addEventListener('mouseleave', () => {
          element.style.animation = '';
        });
        break;
        
      case 'scale':
        element.addEventListener('mouseenter', () => {
          element.style.transform = 'translate3d(0, 0, 0) scale(1.05)';
        });
        element.addEventListener('mouseleave', () => {
          element.style.transform = 'translate3d(0, 0, 0) scale(1)';
        });
        break;
    }
  }

  // Apply CSS-based scroll animations
  public applyCSSScrollAnimation(
    element: HTMLElement,
    animation: 'fade-in' | 'slide-left' | 'slide-right' | 'scale-in',
    config: Partial<CSSAnimationConfig> = {}
  ): void {
    const defaultConfig: CSSAnimationConfig = {
      duration: 600,
      easing: 'ease-out',
      fillMode: 'both',
      ...config
    };

    // Set initial state
    element.style.opacity = '0';
    element.style.transform = 'translate3d(0, 0, 0)';

    // Use Intersection Observer for scroll detection
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const animationName = `css-${animation}`;
          element.style.animation = `${animationName} ${defaultConfig.duration}ms ${defaultConfig.easing} ${defaultConfig.delay || 0}ms ${defaultConfig.fillMode}`;
          observer.unobserve(element);
        }
      });
    }, { threshold: 0.1 });

    observer.observe(element);
  }

  // Cleanup CSS particles
  public cleanupCSSParticles(particles: HTMLElement[]): void {
    particles.forEach(particle => {
      if (particle.parentNode) {
        particle.parentNode.removeChild(particle);
      }
    });
  }

  // Check if CSS animations are supported
  public isSupported(): boolean {
    return typeof document !== 'undefined' && 
           'animate' in document.createElement('div') &&
           CSS.supports('animation', 'test');
  }

  // Get optimal CSS animation settings for device
  public getOptimalSettings(isMobile: boolean, isLowPower: boolean): CSSAnimationConfig {
    if (isLowPower) {
      return {
        duration: 2000,
        easing: 'ease',
        iterationCount: 1
      };
    }

    if (isMobile) {
      return {
        duration: 1500,
        easing: 'ease-in-out',
        iterationCount: 'infinite'
      };
    }

    return {
      duration: 1000,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      iterationCount: 'infinite'
    };
  }

  // Destroy and cleanup
  public destroy(): void {
    if (this.styleSheet && this.styleSheet.ownerNode) {
      this.styleSheet.ownerNode.remove();
    }
    
    this.animationRules.clear();
    this.injectedStyles.clear();
  }
}

// Global instance
export const cssAnimationFallbacks = new CSSAnimationFallbacks();