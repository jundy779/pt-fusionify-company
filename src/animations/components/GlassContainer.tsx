import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GlassPanel, GlassPanelProps } from './GlassPanel';
import { useTheme } from '../../contexts/ThemeContext';

export interface GlassLayer {
  id: string;
  zIndex: number;
  blurIntensity: number;
  backgroundOpacity: number;
  position: {
    x: number;
    y: number;
  };
  size: {
    width: number;
    height: number;
  };
  props?: Partial<GlassPanelProps>;
}

export interface GlassContainerProps {
  /** Child elements */
  children: React.ReactNode;
  /** Enable automatic layer management */
  enableLayerManagement?: boolean;
  /** Maximum number of layers */
  maxLayers?: number;
  /** Base z-index for layers */
  baseZIndex?: number;
  /** Enable layer animations */
  enableLayerAnimations?: boolean;
  /** Layer animation duration */
  layerAnimationDuration?: number;
  /** Enable depth sorting */
  enableDepthSorting?: boolean;
  /** Container className */
  className?: string;
  /** Container styles */
  style?: React.CSSProperties;
  /** Callback when layer order changes */
  onLayerOrderChange?: (layers: GlassLayer[]) => void;
}

export const GlassContainer: React.FC<GlassContainerProps> = ({
  children,
  enableLayerManagement = true,
  maxLayers = 10,
  baseZIndex = 1000,
  enableLayerAnimations = true,
  layerAnimationDuration = 300,
  enableDepthSorting = true,
  className = '',
  style = {},
  onLayerOrderChange
}) => {
  const { theme } = useTheme();
  const [layers, setLayers] = useState<GlassLayer[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const layerIdCounter = useRef(0);

  // Check for reduced motion preference
  const shouldReduceMotion = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  }, []);

  // Generate unique layer ID
  const generateLayerId = useCallback(() => {
    return `glass-layer-${++layerIdCounter.current}`;
  }, []);

  // Add a new glass layer
  const addLayer = useCallback((layerProps: Partial<GlassLayer> = {}) => {
    if (layers.length >= maxLayers) {
      // Remove oldest layer if at max capacity
      setLayers(prev => prev.slice(1));
    }

    const newLayer: GlassLayer = {
      id: generateLayerId(),
      zIndex: baseZIndex + layers.length,
      blurIntensity: 10,
      backgroundOpacity: 0.1,
      position: { x: 0, y: 0 },
      size: { width: 200, height: 150 },
      ...layerProps
    };

    setLayers(prev => {
      const updated = [...prev, newLayer];
      onLayerOrderChange?.(updated);
      return updated;
    });

    return newLayer.id;
  }, [layers.length, maxLayers, baseZIndex, generateLayerId, onLayerOrderChange]);

  // Remove a layer by ID
  const removeLayer = useCallback((layerId: string) => {
    setLayers(prev => {
      const updated = prev.filter(layer => layer.id !== layerId);
      onLayerOrderChange?.(updated);
      return updated;
    });
  }, [onLayerOrderChange]);

  // Update layer properties
  const updateLayer = useCallback((layerId: string, updates: Partial<GlassLayer>) => {
    setLayers(prev => {
      const updated = prev.map(layer => 
        layer.id === layerId ? { ...layer, ...updates } : layer
      );
      onLayerOrderChange?.(updated);
      return updated;
    });
  }, [onLayerOrderChange]);

  // Bring layer to front
  const bringToFront = useCallback((layerId: string) => {
    setLayers(prev => {
      const layer = prev.find(l => l.id === layerId);
      if (!layer) return prev;

      const otherLayers = prev.filter(l => l.id !== layerId);
      const maxZ = Math.max(...otherLayers.map(l => l.zIndex), baseZIndex);
      
      const updated = [
        ...otherLayers,
        { ...layer, zIndex: maxZ + 1 }
      ];
      
      onLayerOrderChange?.(updated);
      return updated;
    });
  }, [baseZIndex, onLayerOrderChange]);

  // Sort layers by depth (z-index)
  const sortLayersByDepth = useCallback(() => {
    if (!enableDepthSorting) return;

    setLayers(prev => {
      const sorted = [...prev].sort((a, b) => a.zIndex - b.zIndex);
      onLayerOrderChange?.(sorted);
      return sorted;
    });
  }, [enableDepthSorting, onLayerOrderChange]);

  // Clear all layers
  const clearLayers = useCallback(() => {
    setLayers([]);
    onLayerOrderChange?.([]);
  }, [onLayerOrderChange]);

  // Handle layer click (bring to front)
  const handleLayerClick = useCallback((layerId: string) => {
    if (enableLayerManagement) {
      bringToFront(layerId);
    }
  }, [enableLayerManagement, bringToFront]);

  // Auto-sort layers when they change
  useEffect(() => {
    if (enableDepthSorting && layers.length > 1) {
      const timeoutId = setTimeout(sortLayersByDepth, 100);
      return () => clearTimeout(timeoutId);
    }
  }, [layers.length, enableDepthSorting, sortLayersByDepth]);

  // Container styles
  const containerStyles: React.CSSProperties = {
    position: 'relative',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    ...style
  };

  // Layer wrapper styles
  const getLayerWrapperStyles = (layer: GlassLayer): React.CSSProperties => ({
    position: 'absolute',
    left: layer.position.x,
    top: layer.position.y,
    width: layer.size.width,
    height: layer.size.height,
    zIndex: layer.zIndex,
    transition: enableLayerAnimations && !shouldReduceMotion() 
      ? `all ${layerAnimationDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)` 
      : 'none',
    cursor: enableLayerManagement ? 'pointer' : 'default'
  });

  return (
    <div
      ref={containerRef}
      className={`glass-container ${className}`}
      style={containerStyles}
      data-theme={theme}
      data-layer-count={layers.length}
    >
      {/* Background layers */}
      {layers.map((layer) => (
        <div
          key={layer.id}
          style={getLayerWrapperStyles(layer)}
          onClick={() => handleLayerClick(layer.id)}
          data-layer-id={layer.id}
        >
          <GlassPanel
            variant="custom"
            blurIntensity={layer.blurIntensity}
            backgroundOpacity={layer.backgroundOpacity}
            zIndex={layer.zIndex}
            enableAnimations={enableLayerAnimations}
            animationDuration={layerAnimationDuration}
            style={{
              width: '100%',
              height: '100%',
              margin: 0,
              padding: '16px'
            }}
            {...layer.props}
          >
            <div className="glass-layer-content">
              Layer {layer.id}
            </div>
          </GlassPanel>
        </div>
      ))}

      {/* Main content */}
      <div 
        className="glass-container-content"
        style={{ 
          position: 'relative', 
          zIndex: baseZIndex + maxLayers + 1 
        }}
      >
        {children}
      </div>

      {/* Layer management controls (development only) */}
      {process.env.NODE_ENV === 'development' && enableLayerManagement && (
        <div
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            zIndex: baseZIndex + maxLayers + 10,
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap'
          }}
        >
          <button
            onClick={() => addLayer()}
            style={{
              padding: '4px 8px',
              fontSize: '12px',
              background: 'rgba(59, 130, 246, 0.8)',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Add Layer
          </button>
          <button
            onClick={clearLayers}
            style={{
              padding: '4px 8px',
              fontSize: '12px',
              background: 'rgba(239, 68, 68, 0.8)',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Clear All
          </button>
          <span
            style={{
              padding: '4px 8px',
              fontSize: '12px',
              background: 'rgba(0, 0, 0, 0.5)',
              color: 'white',
              borderRadius: '4px'
            }}
          >
            Layers: {layers.length}
          </span>
        </div>
      )}
    </div>
  );
};

export default GlassContainer;