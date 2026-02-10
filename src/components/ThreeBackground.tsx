import { useRef, useEffect } from 'react';
import { ParticleSystem, ParticleSystemRef } from '../animations';
import { useTheme } from '../contexts/ThemeContext';
import Advanced3DBackground from './Advanced3DBackground';
import CinematicBackground from './CinematicBackground';
import FloatingElements from './FloatingElements';

interface ThreeBackgroundProps {
  theme?: 'light' | 'dark';
  intensity?: number;
  enableAdvanced3D?: boolean;
  enableCinematic?: boolean;
  enableFloatingElements?: boolean;
}

export default function ThreeBackground({ 
  theme, 
  intensity = 1.0,
  enableAdvanced3D = true,
  enableCinematic = true,
  enableFloatingElements = true
}: ThreeBackgroundProps) {
  const { theme: contextTheme } = useTheme();
  const particleRef = useRef<ParticleSystemRef>(null);
  const currentTheme = theme || contextTheme;

  // Performance monitoring callback
  const handlePerformanceUpdate = (fps: number, particleCount: number) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`3D Background Performance: ${fps}fps, ${particleCount} particles`);
    }
  };

  // Ready callback
  const handleReady = () => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Advanced 3D Background system ready');
    }
  };

  return (
    <div 
      className="absolute inset-0 z-0 w-full h-full overflow-hidden pointer-events-none transform-3d gpu-accelerated"
      style={{ maxWidth: '100vw', maxHeight: '100vh' }}
    >
      {/* Base Background Layer */}
      <div 
        className="absolute inset-0 z-[-10] animate-morph-bg"
        style={{
          backgroundColor: currentTheme === 'dark' ? 'rgb(11, 15, 25)' : 'rgba(59, 130, 246, 0.05)',
          maxWidth: '100%',
          maxHeight: '100%'
        }}
      />
      
      {/* Floating Interactive Elements */}
      {enableFloatingElements && (
        <FloatingElements
          theme={currentTheme}
          count={8}
          enableInteraction={true}
        />
      )}
      
      {/* Cinematic Frame-by-Frame Background */}
      {enableCinematic && (
        <CinematicBackground
          theme={currentTheme}
          intensity={intensity * 0.8}
          enableParallax={true}
        />
      )}
      
      {/* Advanced 3D WebGL Background */}
      {enableAdvanced3D && (
        <Advanced3DBackground
          theme={currentTheme}
          intensity={intensity}
          speed={1.2}
        />
      )}
      
      {/* Enhanced Particle System */}
      <ParticleSystem
        ref={particleRef}
        count={currentTheme === 'light' ? 20 : 30}
        types={['circle', 'dot', 'gradient-orb']}
        behavior="float"
        interactive={false}
        sizeRange={[1, 3]}
        opacityRange={currentTheme === 'light' ? [0.1, 0.3] : [0.2, 0.5]}
        speed={0.6}
        gradients={true}
        enablePerformanceMonitoring={true}
        onPerformanceUpdate={handlePerformanceUpdate}
        onReady={handleReady}
        respectReducedMotion={true}
        className="particle-background animate-particle-glow"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1
        }}
      />
      
      {/* Multi-layer Depth Gradients */}
      <div 
        className="absolute inset-0 opacity-30 pointer-events-none animate-frame-by-frame"
        style={{
          background: currentTheme === 'light' 
            ? `
              radial-gradient(circle at 20% 50%, rgba(0, 98, 204, 0.08) 0%, transparent 60%), 
              radial-gradient(circle at 80% 20%, rgba(8, 145, 178, 0.06) 0%, transparent 60%), 
              radial-gradient(circle at 50% 80%, rgba(124, 58, 237, 0.04) 0%, transparent 60%),
              radial-gradient(circle at 70% 60%, rgba(5, 150, 105, 0.05) 0%, transparent 50%),
              radial-gradient(circle at 30% 30%, rgba(217, 119, 6, 0.03) 0%, transparent 50%)
            `
            : `
              radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.12) 0%, transparent 60%), 
              radial-gradient(circle at 80% 20%, rgba(6, 182, 212, 0.10) 0%, transparent 60%), 
              radial-gradient(circle at 50% 80%, rgba(139, 92, 246, 0.08) 0%, transparent 60%),
              radial-gradient(circle at 70% 60%, rgba(16, 185, 129, 0.09) 0%, transparent 50%),
              radial-gradient(circle at 30% 30%, rgba(245, 158, 11, 0.06) 0%, transparent 50%)
            `,
          zIndex: 2
        }}
      />

      {/* Animated Light Rays with 3D Effect */}
      <div 
        className="absolute inset-0 pointer-events-none animate-light-rays transform-3d"
        style={{
          background: currentTheme === 'dark'
            ? `conic-gradient(from 0deg at 50% 50%, 
                transparent 0deg, 
                rgba(59, 130, 246, 0.04) 30deg, 
                transparent 60deg, 
                rgba(6, 182, 212, 0.03) 90deg, 
                transparent 120deg, 
                rgba(139, 92, 246, 0.04) 150deg, 
                transparent 180deg, 
                rgba(16, 185, 129, 0.03) 210deg, 
                transparent 240deg,
                rgba(245, 158, 11, 0.02) 270deg,
                transparent 300deg,
                rgba(239, 68, 68, 0.03) 330deg,
                transparent 360deg)`
            : `conic-gradient(from 0deg at 50% 50%, 
                transparent 0deg, 
                rgba(0, 98, 204, 0.02) 30deg, 
                transparent 60deg, 
                rgba(8, 145, 178, 0.015) 90deg, 
                transparent 120deg, 
                rgba(124, 58, 237, 0.02) 150deg, 
                transparent 180deg, 
                rgba(5, 150, 105, 0.015) 210deg, 
                transparent 240deg,
                rgba(217, 119, 6, 0.01) 270deg,
                transparent 300deg,
                rgba(185, 28, 28, 0.015) 330deg,
                transparent 360deg)`,
          zIndex: 3,
          animationDuration: '20s',
          animationTimingFunction: 'linear'
        }}
      />

      {/* Cinematic Vignette Effect */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(circle at center, transparent 40%, ${
            currentTheme === 'dark' ? 'rgba(11, 15, 25, 0.3)' : 'rgba(249, 250, 251, 0.2)'
          } 100%)`,
          zIndex: 4
        }}
      />
    </div>
  );
}
