import { useRef, useEffect, useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';

interface FloatingElementsProps {
  theme?: 'light' | 'dark';
  count?: number;
  enableInteraction?: boolean;
}

export default function FloatingElements({ 
  theme, 
  count = 12,
  enableInteraction = true 
}: FloatingElementsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme: contextTheme } = useTheme();
  const currentTheme = theme || contextTheme;
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  const elementsRef = useRef<Array<{
    id: number;
    x: number;
    y: number;
    size: number;
    speed: number;
    rotation: number;
    rotationSpeed: number;
    opacity: number;
    color: string;
    shape: 'circle' | 'square' | 'triangle' | 'hexagon';
    element: HTMLDivElement | null;
  }>>([]);

  // Color palette for floating elements
  const colors = currentTheme === 'dark' 
    ? [
        'rgba(59, 130, 246, 0.6)',   // Blue
        'rgba(6, 182, 212, 0.5)',    // Cyan
        'rgba(139, 92, 246, 0.4)',   // Purple
        'rgba(16, 185, 129, 0.5)',   // Emerald
        'rgba(245, 158, 11, 0.4)',   // Amber
        'rgba(239, 68, 68, 0.3)'     // Red
      ]
    : [
        'rgba(0, 98, 204, 0.4)',     // Dark Blue
        'rgba(8, 145, 178, 0.3)',    // Dark Cyan
        'rgba(124, 58, 237, 0.3)',   // Dark Purple
        'rgba(5, 150, 105, 0.3)',    // Dark Emerald
        'rgba(217, 119, 6, 0.2)',    // Dark Amber
        'rgba(185, 28, 28, 0.2)'     // Dark Red
      ];

  // Mouse tracking for interaction
  useEffect(() => {
    if (!enableInteraction) return;

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: e.clientX,
        y: e.clientY
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [enableInteraction]);

  // Initialize floating elements
  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const elements: typeof elementsRef.current = [];

    // Clear existing elements
    container.innerHTML = '';

    for (let i = 0; i < count; i++) {
      const element = document.createElement('div');
      const size = Math.random() * 60 + 20;
      const shape = ['circle', 'square', 'triangle', 'hexagon'][Math.floor(Math.random() * 4)] as any;
      const color = colors[Math.floor(Math.random() * colors.length)];

      const elementData = {
        id: i,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size,
        speed: Math.random() * 2 + 0.5,
        rotation: 0,
        rotationSpeed: (Math.random() - 0.5) * 2,
        opacity: Math.random() * 0.7 + 0.3,
        color,
        shape,
        element
      };

      // Style the element based on shape
      element.style.position = 'absolute';
      element.style.width = `${size}px`;
      element.style.height = `${size}px`;
      element.style.background = color;
      element.style.opacity = elementData.opacity.toString();
      element.style.pointerEvents = 'none';
      element.style.transition = 'all 0.3s ease-out';
      element.style.willChange = 'transform, opacity';

      // Apply shape-specific styles
      switch (shape) {
        case 'circle':
          element.style.borderRadius = '50%';
          element.style.boxShadow = `0 0 ${size * 0.5}px ${color}`;
          break;
        case 'square':
          element.style.borderRadius = '8px';
          element.style.transform = 'rotate(45deg)';
          element.style.boxShadow = `0 0 ${size * 0.3}px ${color}`;
          break;
        case 'triangle':
          element.style.width = '0';
          element.style.height = '0';
          element.style.background = 'transparent';
          element.style.borderLeft = `${size * 0.5}px solid transparent`;
          element.style.borderRight = `${size * 0.5}px solid transparent`;
          element.style.borderBottom = `${size}px solid ${color}`;
          element.style.filter = `drop-shadow(0 0 ${size * 0.3}px ${color})`;
          break;
        case 'hexagon':
          element.style.borderRadius = '10px';
          element.style.transform = 'rotate(30deg)';
          element.style.clipPath = 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)';
          element.style.boxShadow = `0 0 ${size * 0.4}px ${color}`;
          break;
      }

      container.appendChild(element);
      elements.push(elementData);
    }

    elementsRef.current = elements;

    // Animation loop
    let animationId: number;
    let lastTime = 0;

    const animate = (currentTime: number) => {
      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;

      elements.forEach((elementData) => {
        if (!elementData.element) return;

        // Update position
        elementData.y -= elementData.speed;
        elementData.rotation += elementData.rotationSpeed;

        // Reset position when element goes off screen
        if (elementData.y < -elementData.size) {
          elementData.y = window.innerHeight + elementData.size;
          elementData.x = Math.random() * window.innerWidth;
        }

        // Mouse interaction
        if (enableInteraction) {
          const dx = mousePosition.x - elementData.x;
          const dy = mousePosition.y - elementData.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const maxDistance = 150;

          if (distance < maxDistance) {
            const force = (maxDistance - distance) / maxDistance;
            const angle = Math.atan2(dy, dx);
            elementData.x -= Math.cos(angle) * force * 3;
            elementData.y -= Math.sin(angle) * force * 3;
            
            // Increase opacity and size when near mouse
            elementData.element.style.opacity = Math.min(1, elementData.opacity + force * 0.5).toString();
            elementData.element.style.transform += ` scale(${1 + force * 0.3})`;
          } else {
            elementData.element.style.opacity = elementData.opacity.toString();
          }
        }

        // Apply transforms
        let transform = `translate(${elementData.x}px, ${elementData.y}px)`;
        
        if (elementData.shape === 'square' || elementData.shape === 'hexagon') {
          transform += ` rotate(${elementData.rotation + (elementData.shape === 'square' ? 45 : 30)}deg)`;
        } else {
          transform += ` rotate(${elementData.rotation}deg)`;
        }

        elementData.element.style.transform = transform;
      });

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    // Handle resize
    const handleResize = () => {
      elements.forEach((elementData) => {
        if (elementData.x > window.innerWidth) {
          elementData.x = Math.random() * window.innerWidth;
        }
      });
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [count, colors, currentTheme, enableInteraction, mousePosition.x, mousePosition.y]);

  return (
    <div 
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none"
      style={{ 
        zIndex: -1,
        opacity: currentTheme === 'dark' ? 0.8 : 0.6
      }}
    />
  );
}