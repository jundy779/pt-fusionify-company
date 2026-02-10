import { lazy, Suspense } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import UniversalBackground from './UniversalBackground';
import { ParticleSystem, MorphingBackground, AnimationSystem } from '../animations';

// Lazy load ThreeBackground for better performance
const ThreeBackground = lazy(() => import('./ThreeBackground'));

interface BackgroundManagerProps {
  variant?: 'hero' | 'section' | 'minimal';
  theme?: 'light' | 'dark';
  intensity?: number;
  enableAdvanced3D?: boolean;
  enableParticles?: boolean;
  enableMorphing?: boolean;
  particleCount?: number;
  className?: string;
}

export default function BackgroundManager({
  variant = 'section',
  theme,
  intensity = 1.0,
  enableAdvanced3D = false,
  enableParticles = true,
  enableMorphing = true,
  particleCount,
  className = ''
}: BackgroundManagerProps) {
  const { theme: contextTheme } = useTheme();
  const currentTheme = theme || contextTheme;

  // Configuration based on variant
  const config = {
    hero: {
      universalVariant: 'intense' as const,
      particleCount: currentTheme === 'dark' ? 35 : 25,
      morphingOpacity: 0.2,
      enableAdvanced3D: true,
      showGradientOverlay: true
    },
    section: {
      universalVariant: 'medium' as const,
      particleCount: currentTheme === 'dark' ? 20 : 15,
      morphingOpacity: 0.12,
      enableAdvanced3D: false,
      showGradientOverlay: false
    },
    minimal: {
      universalVariant: 'subtle' as const,
      particleCount: currentTheme === 'dark' ? 12 : 8,
      morphingOpacity: 0.08,
      enableAdvanced3D: false,
      showGradientOverlay: false
    }
  };

  const settings = config[variant];
  const finalParticleCount = particleCount || settings.particleCount;
  const shouldShowAdvanced3D = enableAdvanced3D || settings.enableAdvanced3D;

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {/* Advanced 3D Background for Hero */}
      {shouldShowAdvanced3D && (
        <Suspense fallback={
          <div 
            className="absolute inset-0"
            style={{
              backgroundColor: currentTheme === 'dark' ? 'rgba(11, 15, 25, 0.1)' : 'rgba(59, 130, 246, 0.05)',
              zIndex: -10
            }}
          />
        }>
          <ThreeBackground 
            theme={currentTheme} 
            intensity={intensity * 1.5}
            enableAdvanced3D={true}
            enableCinematic={true}
            enableFloatingElements={variant === 'hero'}
          />
        </Suspense>
      )}
      
      {/* Morphing Background */}
      {enableMorphing && (
        <MorphingBackground
          patterns={variant === 'hero' ? ['waves', 'organic'] : ['organic', 'geometric']}
          morphingSpeed={0.4}
          changeInterval={variant === 'hero' ? 8000 : 12000}
          opacity={settings.morphingOpacity * intensity}
          enableThemeSync={true}
          className="absolute inset-0"
          style={{ zIndex: -4 }}
        />
      )}
      
      {/* Particle System */}
      {enableParticles && (
        <ParticleSystem
          {...AnimationSystem.ParticlePresets.ambient}
          count={finalParticleCount}
          interactive={variant === 'hero'}
          className="absolute inset-0"
          style={{ zIndex: -3 }}
          enableMobileOptimizations={true}
          respectReducedMotion={true}
        />
      )}
      
      {/* Universal Background */}
      <UniversalBackground
        theme={currentTheme}
        variant={settings.universalVariant}
        enableParticles={true}
        enableWaves={variant !== 'minimal'}
        enableGradients={true}
        targetFPS={90}
      />
      
      {/* Gradient Overlay for Hero */}
      {settings.showGradientOverlay && (
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: currentTheme === 'dark'
              ? `radial-gradient(circle at 30% 40%, rgba(59, 130, 246, 0.15) 0%, transparent 50%),
                 radial-gradient(circle at 70% 60%, rgba(6, 182, 212, 0.12) 0%, transparent 50%),
                 radial-gradient(circle at 50% 80%, rgba(139, 92, 246, 0.10) 0%, transparent 50%)`
              : `radial-gradient(circle at 30% 40%, rgba(0, 98, 204, 0.08) 0%, transparent 50%),
                 radial-gradient(circle at 70% 60%, rgba(8, 145, 178, 0.06) 0%, transparent 50%),
                 radial-gradient(circle at 50% 80%, rgba(124, 58, 237, 0.05) 0%, transparent 50%)`,
            zIndex: -1
          }}
        />
      )}
    </div>
  );
}