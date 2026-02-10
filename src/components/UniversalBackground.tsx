import { useRef, useEffect, useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';

interface UniversalBackgroundProps {
  theme?: 'light' | 'dark';
  variant?: 'subtle' | 'medium' | 'intense';
  enableParticles?: boolean;
  enableWaves?: boolean;
  enableGradients?: boolean;
  targetFPS?: number;
}

export default function UniversalBackground({ 
  theme, 
  variant = 'medium',
  enableParticles = true,
  enableWaves = true,
  enableGradients = true,
  targetFPS = 90
}: UniversalBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme: contextTheme } = useTheme();
  const currentTheme = theme || contextTheme;
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  const animationRef = useRef<number>();
  const particlesRef = useRef<Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    opacity: number;
    color: string;
    life: number;
    maxLife: number;
  }>>([]);

  // Frame timing for 90fps
  const frameInterval = 1000 / targetFPS;
  const lastFrameTimeRef = useRef(0);

  // Intensity settings based on variant
  const intensitySettings = {
    subtle: { particles: 8, opacity: 0.3, speed: 0.3 },
    medium: { particles: 15, opacity: 0.4, speed: 0.5 },
    intense: { particles: 25, opacity: 0.6, speed: 0.8 }
  };

  const settings = intensitySettings[variant];

  // Simplified color palette
  const colorPalette = currentTheme === 'dark' 
    ? [
        'rgba(59, 130, 246, 0.3)',   // Blue
        'rgba(6, 182, 212, 0.2)',    // Cyan
        'rgba(139, 92, 246, 0.2)',   // Purple
        'rgba(16, 185, 129, 0.2)',   // Emerald
      ]
    : [
        'rgba(0, 98, 204, 0.2)',     // Dark Blue
        'rgba(8, 145, 178, 0.15)',   // Dark Cyan
        'rgba(124, 58, 237, 0.15)',  // Dark Purple
        'rgba(5, 150, 105, 0.15)',   // Dark Emerald
      ];

  // Throttled mouse tracking
  useEffect(() => {
    let throttleTimer: number | null = null;
    
    const handleMouseMove = (e: MouseEvent) => {
      if (throttleTimer) return;
      
      throttleTimer = window.setTimeout(() => {
        setMousePosition({
          x: e.clientX,
          y: e.clientY
        });
        throttleTimer = null;
      }, 32); // ~30fps mouse tracking for performance
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (throttleTimer) clearTimeout(throttleTimer);
    };
  }, []);

  // Initialize particles
  const initializeParticles = () => {
    const particles = [];
    const particleCount = settings.particles;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * (window.innerWidth || 800),
        y: Math.random() * (window.innerHeight || 600),
        vx: (Math.random() - 0.5) * settings.speed,
        vy: (Math.random() - 0.5) * settings.speed,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * settings.opacity + 0.1,
        color: colorPalette[Math.floor(Math.random() * colorPalette.length)],
        life: 0,
        maxLife: Math.random() * 400 + 200
      });
    }

    particlesRef.current = particles;
  };

  // Optimized animation loop for 90fps
  const animate = (currentTime: number) => {
    // Frame rate limiting
    if (currentTime - lastFrameTimeRef.current < frameInterval) {
      animationRef.current = requestAnimationFrame(animate);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      animationRef.current = requestAnimationFrame(animate);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      animationRef.current = requestAnimationFrame(animate);
      return;
    }

    lastFrameTimeRef.current = currentTime;

    // Clear canvas with subtle fade
    ctx.fillStyle = currentTheme === 'dark' 
      ? 'rgba(11, 15, 25, 0.03)' 
      : 'rgba(249, 250, 251, 0.03)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw waves if enabled
    if (enableWaves) {
      ctx.save();
      ctx.globalAlpha = 0.1;
      ctx.strokeStyle = currentTheme === 'dark' 
        ? 'rgba(59, 130, 246, 0.2)' 
        : 'rgba(0, 98, 204, 0.15)';
      ctx.lineWidth = 1;
      
      const time = currentTime * 0.001;
      ctx.beginPath();
      for (let x = 0; x <= canvas.width; x += 10) {
        const y = canvas.height * 0.5 + Math.sin(x * 0.01 + time) * 20;
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    // Update and draw particles
    if (enableParticles) {
      particlesRef.current.forEach((particle) => {
        // Simple mouse avoidance
        const dx = mousePosition.x - particle.x;
        const dy = mousePosition.y - particle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 80) {
          const force = (80 - distance) / 80 * 0.3;
          particle.vx -= (dx / distance) * force * 0.05;
          particle.vy -= (dy / distance) * force * 0.05;
        }

        // Update position
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life++;

        // Boundary wrapping
        if (particle.x < 0) particle.x = canvas.width;
        if (particle.x > canvas.width) particle.x = 0;
        if (particle.y < 0) particle.y = canvas.height;
        if (particle.y > canvas.height) particle.y = 0;

        // Reset particle if life exceeded
        if (particle.life > particle.maxLife) {
          particle.x = Math.random() * canvas.width;
          particle.y = Math.random() * canvas.height;
          particle.life = 0;
          particle.vx = (Math.random() - 0.5) * settings.speed;
          particle.vy = (Math.random() - 0.5) * settings.speed;
          particle.color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
        }

        // Draw particle
        ctx.save();
        ctx.globalAlpha = particle.opacity;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    // Draw gradient overlay
    if (enableGradients) {
      const gradient = ctx.createRadialGradient(
        canvas.width * 0.5, canvas.height * 0.5, 0,
        canvas.width * 0.5, canvas.height * 0.5, canvas.width * 0.3
      );
      gradient.addColorStop(0, currentTheme === 'dark' 
        ? 'rgba(59, 130, 246, 0.01)' 
        : 'rgba(0, 98, 204, 0.005)');
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    animationRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set canvas size
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };

    resizeCanvas();
    initializeParticles();

    // Start animation
    animationRef.current = requestAnimationFrame(animate);

    // Handle resize
    const handleResize = () => {
      resizeCanvas();
      initializeParticles();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [currentTheme, variant]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ 
        zIndex: -1,
        opacity: settings.opacity
      }}
    />
  );
}