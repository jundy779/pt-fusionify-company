import React, { useEffect, useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { GlassPanel, GlassPanelProps } from './GlassPanel';
import { useTheme } from '../../contexts/ThemeContext';

export interface GlassModalProps extends Omit<GlassPanelProps, 'variant'> {
  /** Whether the modal is open */
  isOpen: boolean;
  /** Callback when modal should close */
  onClose: () => void;
  /** Modal title */
  title?: string;
  /** Show close button */
  showCloseButton?: boolean;
  /** Close on backdrop click */
  closeOnBackdropClick?: boolean;
  /** Close on escape key */
  closeOnEscape?: boolean;
  /** Modal size */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  /** Center the modal */
  centered?: boolean;
  /** Enable backdrop blur */
  enableBackdropBlur?: boolean;
  /** Backdrop blur intensity */
  backdropBlurIntensity?: number;
  /** Backdrop opacity */
  backdropOpacity?: number;
  /** Animation type */
  animationType?: 'fade' | 'scale' | 'slideUp' | 'slideDown' | 'none';
  /** Portal container selector */
  portalContainer?: string | Element;
  /** Prevent body scroll when open */
  preventBodyScroll?: boolean;
  /** Focus trap */
  enableFocusTrap?: boolean;
  /** Initial focus element selector */
  initialFocus?: string;
  /** Return focus element selector */
  returnFocus?: string;
}

export const GlassModal: React.FC<GlassModalProps> = ({
  isOpen,
  onClose,
  title,
  showCloseButton = true,
  closeOnBackdropClick = true,
  closeOnEscape = true,
  size = 'md',
  centered = true,
  enableBackdropBlur = true,
  backdropBlurIntensity = 8,
  backdropOpacity = 0.3,
  animationType = 'scale',
  portalContainer,
  preventBodyScroll = true,
  enableFocusTrap = true,
  initialFocus,
  returnFocus,
  children,
  ...glassPanelProps
}) => {
  const { theme } = useTheme();
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [previousActiveElement, setPreviousActiveElement] = useState<Element | null>(null);

  // Check for reduced motion preference
  const shouldReduceMotion = useCallback(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  }, []);

  // Get modal size styles
  const getSizeStyles = () => {
    const baseStyles = {
      maxHeight: '90vh',
      maxWidth: '90vw',
      width: 'auto',
      minWidth: '320px'
    };

    switch (size) {
      case 'sm':
        return { ...baseStyles, width: '400px' };
      case 'md':
        return { ...baseStyles, width: '500px' };
      case 'lg':
        return { ...baseStyles, width: '700px' };
      case 'xl':
        return { ...baseStyles, width: '900px' };
      case 'full':
        return { 
          width: '95vw', 
          height: '95vh', 
          maxWidth: '95vw', 
          maxHeight: '95vh' 
        };
      default:
        return baseStyles;
    }
  };

  // Get animation styles
  const getAnimationStyles = () => {
    if (shouldReduceMotion() || animationType === 'none') {
      return {
        opacity: isVisible ? 1 : 0,
        transform: 'none',
        transition: 'opacity 150ms ease-in-out'
      };
    }

    const baseTransition = 'all 300ms cubic-bezier(0.25, 0.46, 0.45, 0.94)';

    switch (animationType) {
      case 'fade':
        return {
          opacity: isVisible ? 1 : 0,
          transform: 'none',
          transition: baseTransition
        };
      case 'scale':
        return {
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'scale(1)' : 'scale(0.95)',
          transition: baseTransition
        };
      case 'slideUp':
        return {
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
          transition: baseTransition
        };
      case 'slideDown':
        return {
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0)' : 'translateY(-20px)',
          transition: baseTransition
        };
      default:
        return {
          opacity: isVisible ? 1 : 0,
          transform: 'none',
          transition: baseTransition
        };
    }
  };

  // Handle backdrop click
  const handleBackdropClick = useCallback((event: React.MouseEvent) => {
    if (closeOnBackdropClick && event.target === event.currentTarget) {
      onClose();
    }
  }, [closeOnBackdropClick, onClose]);

  // Handle escape key
  const handleEscapeKey = useCallback((event: KeyboardEvent) => {
    if (closeOnEscape && event.key === 'Escape') {
      onClose();
    }
  }, [closeOnEscape, onClose]);

  // Focus trap implementation
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!enableFocusTrap || !isOpen) return;

    if (event.key === 'Tab') {
      const modal = document.querySelector('[data-glass-modal="true"]');
      if (!modal) return;

      const focusableElements = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      
      const firstElement = focusableElements[0] as HTMLElement;
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          event.preventDefault();
          lastElement?.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          event.preventDefault();
          firstElement?.focus();
        }
      }
    }
  }, [enableFocusTrap, isOpen]);

  // Manage body scroll
  useEffect(() => {
    if (!preventBodyScroll) return;

    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen, preventBodyScroll]);

  // Handle modal open/close animations
  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      // Store current active element for return focus
      setPreviousActiveElement(document.activeElement);
      
      // Small delay to ensure DOM is ready
      const timer = setTimeout(() => {
        setIsVisible(true);
        
        // Focus initial element
        if (initialFocus) {
          const element = document.querySelector(initialFocus) as HTMLElement;
          element?.focus();
        }
      }, 10);

      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
      
      // Wait for animation to complete before hiding
      const timer = setTimeout(() => {
        setIsAnimating(false);
        
        // Return focus
        if (returnFocus) {
          const element = document.querySelector(returnFocus) as HTMLElement;
          element?.focus();
        } else if (previousActiveElement) {
          (previousActiveElement as HTMLElement).focus();
        }
      }, shouldReduceMotion() ? 150 : 300);

      return () => clearTimeout(timer);
    }
  }, [isOpen, initialFocus, returnFocus, previousActiveElement, shouldReduceMotion]);

  // Add event listeners
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscapeKey);
      document.addEventListener('keydown', handleKeyDown);
      
      return () => {
        document.removeEventListener('keydown', handleEscapeKey);
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, handleEscapeKey, handleKeyDown]);

  // Don't render if not open and not animating
  if (!isOpen && !isAnimating) {
    return null;
  }

  // Get portal container
  const getPortalContainer = () => {
    if (typeof portalContainer === 'string') {
      return document.querySelector(portalContainer) || document.body;
    }
    return portalContainer || document.body;
  };

  // Backdrop styles
  const backdropStyles: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    display: 'flex',
    alignItems: centered ? 'center' : 'flex-start',
    justifyContent: 'center',
    padding: centered ? '20px' : '20px 20px 0',
    background: `rgba(0, 0, 0, ${backdropOpacity})`,
    backdropFilter: enableBackdropBlur ? `blur(${backdropBlurIntensity}px)` : 'none',
    WebkitBackdropFilter: enableBackdropBlur ? `blur(${backdropBlurIntensity}px)` : 'none',
    opacity: isVisible ? 1 : 0,
    transition: shouldReduceMotion() 
      ? 'opacity 150ms ease-in-out' 
      : 'all 300ms cubic-bezier(0.25, 0.46, 0.45, 0.94)'
  };

  // Modal content styles
  const modalStyles: React.CSSProperties = {
    ...getSizeStyles(),
    ...getAnimationStyles(),
    margin: centered ? 'auto' : '0 auto',
    outline: 'none'
  };

  const modalContent = (
    <div
      style={backdropStyles}
      onClick={handleBackdropClick}
      data-glass-modal-backdrop="true"
    >
      <div
        style={modalStyles}
        data-glass-modal="true"
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? 'glass-modal-title' : undefined}
        tabIndex={-1}
      >
        <GlassPanel
          variant="modal"
          enableAnimations={false} // We handle animations at the modal level
          {...glassPanelProps}
          style={{
            width: '100%',
            height: '100%',
            margin: 0,
            position: 'relative',
            ...glassPanelProps.style
          }}
        >
          {/* Header */}
          {(title || showCloseButton) && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: title ? '20px' : '0',
                paddingBottom: title ? '16px' : '0',
                borderBottom: title ? `1px solid rgba(${theme === 'dark' ? '255,255,255' : '0,0,0'}, 0.1)` : 'none'
              }}
            >
              {title && (
                <h2
                  id="glass-modal-title"
                  style={{
                    margin: 0,
                    fontSize: '1.25rem',
                    fontWeight: '600',
                    color: theme === 'dark' ? '#ffffff' : '#1f2937'
                  }}
                >
                  {title}
                </h2>
              )}
              
              {showCloseButton && (
                <button
                  onClick={onClose}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1.5rem',
                    cursor: 'pointer',
                    padding: '4px',
                    borderRadius: '4px',
                    color: theme === 'dark' ? '#9ca3af' : '#6b7280',
                    transition: 'color 150ms ease-in-out'
                  }}
                  aria-label="Close modal"
                >
                  ×
                </button>
              )}
            </div>
          )}

          {/* Content */}
          <div className="glass-modal-content">
            {children}
          </div>
        </GlassPanel>
      </div>
    </div>
  );

  return createPortal(modalContent, getPortalContainer());
};

export default GlassModal;