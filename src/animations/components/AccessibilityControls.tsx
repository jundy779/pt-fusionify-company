import React, { useState } from 'react';
import { useMotionReducer } from '../utils/motionReducer';
import { useTheme } from '../../contexts/ThemeContext';

export interface AccessibilityControlsProps {
  /** Show as floating panel */
  floating?: boolean;
  /** Position of floating panel */
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  /** Show reduced UI */
  compact?: boolean;
  /** Custom CSS class */
  className?: string;
  /** Custom styles */
  style?: React.CSSProperties;
  /** Callback when settings change */
  onSettingsChange?: (settings: any) => void;
}

export const AccessibilityControls: React.FC<AccessibilityControlsProps> = ({
  floating = false,
  position = 'bottom-right',
  compact = false,
  className = '',
  style = {},
  onSettingsChange
}) => {
  const { theme } = useTheme();
  const {
    settings,
    preferences,
    overrideSettings,
    resetToSystemPreferences,
    getAriaAttributes
  } = useMotionReducer();

  const [isExpanded, setIsExpanded] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSettingChange = (key: string, value: any) => {
    const newSettings = { [key]: value };
    overrideSettings(newSettings);
    onSettingsChange?.(newSettings);
  };

  const handleReset = () => {
    resetToSystemPreferences();
    onSettingsChange?.(settings);
  };

  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4'
  };

  const baseClasses = floating
    ? `fixed ${positionClasses[position]} z-50`
    : 'relative';

  const panelClasses = `
    ${baseClasses}
    bg-white dark:bg-gray-800 
    border border-gray-200 dark:border-gray-700
    rounded-lg shadow-lg
    ${floating ? 'max-w-sm' : 'w-full'}
    ${className}
  `;

  if (compact) {
    return (
      <div className={panelClasses} style={style}>
        <div className="p-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              Accessibility
            </h3>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              aria-label={isExpanded ? 'Collapse controls' : 'Expand controls'}
              {...getAriaAttributes('interactive')}
            >
              <svg
                className={`w-4 h-4 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          {isExpanded && (
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.enableAnimations}
                  onChange={(e) => handleSettingChange('enableAnimations', e.target.checked)}
                  className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs text-gray-700 dark:text-gray-300">
                  Enable Animations
                </span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.enableParticles}
                  onChange={(e) => handleSettingChange('enableParticles', e.target.checked)}
                  className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-xs text-gray-700 dark:text-gray-300">
                  Enable Particles
                </span>
              </label>

              <button
                onClick={handleReset}
                className="w-full px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                Reset to System
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={panelClasses} style={style}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Accessibility Settings
          </h3>
          <button
            onClick={handleReset}
            className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            {...getAriaAttributes('interactive')}
          >
            Reset
          </button>
        </div>

        {/* System Preferences Info */}
        <div className="mb-6 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
            System Preferences
          </h4>
          <div className="space-y-1 text-xs text-blue-800 dark:text-blue-200">
            <div className="flex justify-between">
              <span>Reduced Motion:</span>
              <span className={preferences.prefersReducedMotion ? 'text-green-600' : 'text-gray-500'}>
                {preferences.prefersReducedMotion ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>High Contrast:</span>
              <span className={preferences.prefersHighContrast ? 'text-green-600' : 'text-gray-500'}>
                {preferences.prefersHighContrast ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Color Scheme:</span>
              <span className="capitalize">{preferences.prefersColorScheme}</span>
            </div>
          </div>
        </div>

        {/* Animation Controls */}
        <div className="space-y-4">
          <div>
            <label className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Enable Animations
              </span>
              <input
                type="checkbox"
                checked={settings.enableAnimations}
                onChange={(e) => handleSettingChange('enableAnimations', e.target.checked)}
                className="ml-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                {...getAriaAttributes('interactive')}
              />
            </label>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Controls all animation effects throughout the interface
            </p>
          </div>

          <div>
            <label className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Enable Particles
              </span>
              <input
                type="checkbox"
                checked={settings.enableParticles}
                onChange={(e) => handleSettingChange('enableParticles', e.target.checked)}
                className="ml-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                {...getAriaAttributes('interactive')}
              />
            </label>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Controls floating particle effects and decorative elements
            </p>
          </div>

          <div>
            <label className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Enable Interactive Effects
              </span>
              <input
                type="checkbox"
                checked={settings.enableInteractiveEffects}
                onChange={(e) => handleSettingChange('enableInteractiveEffects', e.target.checked)}
                className="ml-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                {...getAriaAttributes('interactive')}
              />
            </label>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Controls hover effects, magnetic attraction, and interactive animations
            </p>
          </div>

          <div>
            <label className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Enable Background Patterns
              </span>
              <input
                type="checkbox"
                checked={settings.enableBackgroundPatterns}
                onChange={(e) => handleSettingChange('enableBackgroundPatterns', e.target.checked)}
                className="ml-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                {...getAriaAttributes('interactive')}
              />
            </label>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Controls animated background patterns and morphing effects
            </p>
          </div>

          {/* Advanced Controls */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              {...getAriaAttributes('interactive')}
            >
              <svg
                className={`w-4 h-4 mr-2 transform transition-transform ${showAdvanced ? 'rotate-90' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              Advanced Settings
            </button>

            {showAdvanced && (
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Animation Duration: {settings.animationDuration}ms
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1000"
                    step="50"
                    value={settings.animationDuration}
                    onChange={(e) => handleSettingChange('animationDuration', parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                    {...getAriaAttributes('interactive')}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Particle Count: {settings.particleCount}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={settings.particleCount}
                    onChange={(e) => handleSettingChange('particleCount', parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                    {...getAriaAttributes('interactive')}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Effect Intensity: {Math.round(settings.effectIntensity * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={settings.effectIntensity}
                    onChange={(e) => handleSettingChange('effectIntensity', parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                    {...getAriaAttributes('interactive')}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Accessibility Info */}
        <div className="mt-6 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <h4 className="text-sm font-medium text-green-900 dark:text-green-100 mb-2">
            Accessibility Features
          </h4>
          <ul className="space-y-1 text-xs text-green-800 dark:text-green-200">
            <li>• Respects system reduced motion preferences</li>
            <li>• Provides alternative text for screen readers</li>
            <li>• Maintains keyboard navigation support</li>
            <li>• Adapts to high contrast mode</li>
            <li>• Supports forced colors mode</li>
            <li>• WCAG 2.1 AA compliant</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AccessibilityControls;