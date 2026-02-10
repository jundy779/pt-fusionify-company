import { useRef, useEffect, useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';

interface CinematicBackgroundProps {
  theme?: 'light' | 'dark';
  intensity?: number;
  enableParallax?: boolean;
}

export default function CinematicBackground({ 
  theme, 
  intensity = 1.0,
  enableParallax = true 
}: CinematicBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme: contextTheme } = useTheme();
  const currentTheme = theme || contextTheme;
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  const animationRef = useRef<number>();
  const particlesRef = useRef<Array<{
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    size: number;
    opacity: number;
    color: string;
    life: number;
    maxLife: number;
    type: 'orb' | 'line' | 'dot' | 'ring';
  }>>([]);

  // Frame-by-frame animation data
  const frameData = useRef({
    frame: 0,
    time: 0,
    deltaTime: 0,
    lastTime: 0
  });

  // Color palettes based on theme
  const colorPalette = currentTheme === 'dark' 
    ? [
        'rgba(59, 130, 246, 0.8)',   // Blue
        'rgba(6, 182, 212, 0.7)',    // Cyan
        'rgba(139, 92, 246, 0.6)',   // Purple
        'rgba(16, 185, 129, 0.5)',   // Emerald
        'rgba(245, 158, 11, 0.4)'    // Amber
      ]
    : [
        'rgba(0, 98, 204, 0.6)',     // Dark Blue
        'rgba(8, 145, 178, 0.5)',    // Dark Cyan
        'rgba(124, 58, 237, 0.4)',   // Dark Purple
        'rgba(5, 150, 105, 0.4)',    // Dark Emerald
        'rgba(217, 119, 6, 0.3)'     // Dark Amber
      ];

  // Mouse tracking for parallax
  useEffect(() => {
    if (!enableParallax) return;

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [enableParallax]);

  // Initialize particles
  const initializeParticles = () => {
    const particles = [];
    const particleCount = Math.floor(80 * intensity);

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        z: Math.random() * 100,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        vz: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 4 + 1,
        opacity: Math.random() * 0.8 + 0.2,
        color: colorPalette[Math.floor(Math.random() * colorPalette.length)],
        life: 0,
        maxLife: Math.random() * 300 + 200,
        type: ['orb', 'line', 'dot', 'ring'][Math.floor(Math.random() * 4)] as any
      });
    }

    particlesRef.current = particles;
  };

  // Draw different particle types
  const drawParticle = (ctx: CanvasRenderingContext2D, particle: any) => {
    const { x, y, size, opacity, color, life, maxLife, type } = particle;
    const lifeRatio = life / maxLife;
    const alpha = opacity * (1 - lifeRatio) * intensity;

    ctx.save();
    ctx.globalAlpha = alpha;

    switch (type) {
      case 'orb':
        // Glowing orb with gradient
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 2);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, size * 2, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'line':
        // Animated line
        ctx.strokeStyle = color;
        ctx.lineWidth = size * 0.5;
        ctx.beginPath();
        ctx.moveTo(x - size * 2, y);
        ctx.lineTo(x + size * 2, y);
        ctx.stroke();
        break;

      case 'dot':
        // Simple dot
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'ring':
        // Animated ring
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, size * (1 + lifeRatio), 0, Math.PI * 2);
        ctx.stroke();
        break;
    }

    ctx.restore();
  };

  // Animation loop optimized for 90fps
  const animate = (currentTime: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Calculate delta time for smooth 90fps animation
    frameData.current.deltaTime = currentTime - frameData.current.lastTime;
    frameData.current.lastTime = currentTime;
    frameData.current.time = currentTime * 0.001; // Convert to seconds
    frameData.current.frame++;

    // Frame rate limiting for consistent 90fps
    const targetFPS = 90;
    const frameInterval = 1000 / targetFPS;
    if (frameData.current.deltaTime < frameInterval) {
      animationRef.current = requestAnimationFrame(animate);
      return;
    }

    // Clear canvas with fade effect for trails
    ctx.fillStyle = currentTheme === 'dark' 
      ? 'rgba(11, 15, 25, 0.1)' 
      : 'rgba(249, 250, 251, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Update and draw particles
    particlesRef.current.forEach((particle, index) => {
      // Update position with parallax effect
      const parallaxX = enableParallax ? mousePosition.x * particle.z * 0.01 : 0;
      const parallaxY = enableParallax ? mousePosition.y * particle.z * 0.01 : 0;

      particle.x += particle.vx + parallaxX;
      particle.y += particle.vy + parallaxY;
      particle.z += particle.vz;
      particle.life++;

      // Wrap around screen edges
      if (particle.x < -50) particle.x = canvas.width + 50;
      if (particle.x > canvas.width + 50) particle.x = -50;
      if (particle.y < -50) particle.y = canvas.height + 50;
      if (particle.y > canvas.height + 50) particle.y = -50;

      // Add some wave motion
      particle.x += Math.sin(frameData.current.time + particle.z * 0.01) * 0.5;
      particle.y += Math.cos(frameData.current.time + particle.z * 0.01) * 0.3;

      // Reset particle if life exceeded
      if (particle.life > particle.maxLife) {
        particle.x = Math.random() * canvas.width;
        particle.y = Math.random() * canvas.height;
        particle.life = 0;
        particle.color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      }

      drawParticle(ctx, particle);
    });

    // Draw connecting lines between nearby particles
    if (frameData.current.frame % 2 === 0) { // Every other frame for performance
      ctx.strokeStyle = currentTheme === 'dark' 
        ? 'rgba(59, 130, 246, 0.1)' 
        : 'rgba(0, 98, 204, 0.05)';
      ctx.lineWidth = 1;

      for (let i = 0; i < particlesRef.current.length; i++) {
        for (let j = i + 1; j < particlesRef.current.length; j++) {
          const p1 = particlesRef.current[i];
          const p2 = particlesRef.current[j];
          const distance = Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);

          if (distance < 150) {
            const alpha = (150 - distance) / 150 * 0.3;
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    animationRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    initializeParticles();

    // Start animation
    animationRef.current = requestAnimationFrame(animate);

    // Handle resize
    window.addEventListener('resize', resizeCanvas);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [currentTheme, intensity, mousePosition.x, mousePosition.y]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ 
        zIndex: -2,
        opacity: currentTheme === 'dark' ? 0.9 : 0.7
      }}
    />
  );
}