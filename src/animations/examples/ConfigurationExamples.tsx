/**
 * Configuration Examples
 * Comprehensive examples showing how to use the configuration system
 */

import React, { useState } from 'react';
import { ParticleSystem } from '../components/ParticleSystem';
import { GlassPanel } from '../components/GlassPanel';
import { MorphingBackground } from '../components/MorphingBackground';
import { useAnimationConfig } from '../config/ConfigurationManager';
import { useCustomization } from '../config/CustomizationSystem';
import { customizationSystem } from '../config/CustomizationSystem';

// Example 1: Basic Configuration Usage
export const BasicConfigurationExample: React.FC = () => {
  const { config, updateComponent } = useAnimationConfig();

  const handleParticleCountChange = (count: number) => {
    updateComponent('particles', { count });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Basic Configuration</h2>
      
      <div className="bg-gray-100 p-4 rounded-lg">
        <label className="block text-sm font-medium mb-2">
          Particle Count: {config.components.particles?.count || 30}
        </label>
        <input
          type="range"
          min="0"
          max="100"
          value={config.components.particles?.count || 30}
          onChange={(e) => handleParticleCountChange(parseInt(e.target.value))}
          className="w-full"
        />
      </div>

      <div className="h-64 relative border rounded-lg overflow-hidden">
        <ParticleSystem
          count={config.components.particles?.count}
          types={config.components.particles?.types}
          behavior={config.components.particles?.behavior}
          speed={config.components.particles?.speed}
          interactive={config.components.particles?.interactive}
        />
      </div>
    </div>
  );
};

// Example 2: Preset Application
export const PresetExample: React.FC = () => {
  const { presets, applyPreset, currentConfig } = useCustomization();
  const [selectedPreset, setSelectedPreset] = useState('Standard');

  const handlePresetChange = (presetName: string) => {
    setSelectedPreset(presetName);
    applyPreset(presetName);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Preset Examples</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {presets.map((preset) => (
          <div
            key={preset.name}
            className={`p-4 border rounded-lg cursor-pointer transition-colors ${
              selectedPreset === preset.name
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => handlePresetChange(preset.name)}
          >
            <h3 className="font-semibold">{preset.name}</h3>
            <p className="text-sm text-gray-600 mt-1">{preset.description}</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {preset.tags?.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-1 text-xs bg-gray-100 rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="h-64 relative border rounded-lg overflow-hidden">
        <ParticleSystem
          count={currentConfig.components.particles?.count}
          types={currentConfig.components.particles?.types}
          behavior={currentConfig.components.particles?.behavior}
          speed={currentConfig.components.particles?.speed}
          interactive={currentConfig.components.particles?.interactive}
        />
      </div>
    </div>
  );
};

// Example 3: Theme Customization
export const ThemeExample: React.FC = () => {
  const { themes, applyTheme } = useCustomization();
  const [selectedTheme, setSelectedTheme] = useState('Ocean Blue');

  const handleThemeChange = (themeName: string) => {
    setSelectedTheme(themeName);
    applyTheme(themeName);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Theme Examples</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {themes.map((theme) => (
          <div
            key={theme.name}
            className={`p-4 border rounded-lg cursor-pointer transition-colors ${
              selectedTheme === theme.name
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => handleThemeChange(theme.name)}
          >
            <div
              className="w-full h-8 rounded mb-3"
              style={{ background: theme.preview }}
            />
            <h3 className="font-semibold">{theme.name}</h3>
            <p className="text-sm text-gray-600 mt-1">{theme.description}</p>
          </div>
        ))}
      </div>

      <div className="h-64 relative border rounded-lg overflow-hidden">
        <MorphingBackground
          patternType="waves"
          speed={1.0}
          intensity={0.5}
          syncWithTheme={true}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <GlassPanel
            variant="card"
            className="p-6 max-w-sm"
          >
            <h3 className="text-lg font-semibold mb-2">Glass Panel</h3>
            <p className="text-sm opacity-80">
              This glass panel adapts to the selected theme colors and effects.
            </p>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
};

// Example 4: Advanced Customization
export const AdvancedCustomizationExample: React.FC = () => {
  const { groups, applyCustomization, currentConfig } = useCustomization();
  const [activeGroup, setActiveGroup] = useState('Particles');

  const handleCustomizationChange = (groupName: string, optionName: string, value: any) => {
    applyCustomization(groupName, optionName, value);
  };

  const activeGroupData = groups.find(g => g.name === activeGroup);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Advanced Customization</h2>
      
      <div className="flex flex-wrap gap-2 mb-4">
        {groups.map((group) => (
          <button
            key={group.name}
            onClick={() => setActiveGroup(group.name)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeGroup === group.name
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 hover:bg-gray-200'
            }`}
          >
            {group.icon} {group.name}
          </button>
        ))}
      </div>

      {activeGroupData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">{activeGroupData.name} Settings</h3>
            <p className="text-sm text-gray-600">{activeGroupData.description}</p>
            
            {activeGroupData.options.map((option) => (
              <div key={option.name} className="space-y-2">
                <label className="block text-sm font-medium">
                  {option.name}
                  {option.impact && (
                    <span className={`ml-2 px-2 py-1 text-xs rounded ${
                      option.impact === 'high' ? 'bg-red-100 text-red-800' :
                      option.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {option.impact} impact
                    </span>
                  )}
                </label>
                <p className="text-xs text-gray-500">{option.description}</p>
                
                {option.type === 'boolean' && (
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      defaultChecked={option.defaultValue}
                      onChange={(e) => handleCustomizationChange(
                        activeGroupData.name,
                        option.name,
                        e.target.checked
                      )}
                      className="mr-2"
                    />
                    Enable
                  </label>
                )}
                
                {option.type === 'range' && (
                  <div>
                    <input
                      type="range"
                      min={option.min}
                      max={option.max}
                      step={option.step}
                      defaultValue={option.defaultValue}
                      onChange={(e) => handleCustomizationChange(
                        activeGroupData.name,
                        option.name,
                        parseFloat(e.target.value)
                      )}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{option.min}</span>
                      <span>{option.max}</span>
                    </div>
                  </div>
                )}
                
                {option.type === 'select' && option.options && (
                  <select
                    defaultValue={option.defaultValue}
                    onChange={(e) => handleCustomizationChange(
                      activeGroupData.name,
                      option.name,
                      e.target.value
                    )}
                    className="w-full p-2 border rounded"
                  >
                    {option.options.map((opt: any) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            ))}
          </div>

          <div className="h-96 relative border rounded-lg overflow-hidden">
            <ParticleSystem
              count={currentConfig.components.particles?.count}
              types={currentConfig.components.particles?.types}
              behavior={currentConfig.components.particles?.behavior}
              speed={currentConfig.components.particles?.speed}
              interactive={currentConfig.components.particles?.interactive}
              gradients={currentConfig.components.particles?.gradients}
            />
            <div className="absolute bottom-4 left-4 right-4">
              <GlassPanel
                variant="card"
                blur={currentConfig.components.glass?.blur}
                opacity={currentConfig.components.glass?.opacity}
                border={currentConfig.components.glass?.border}
                className="p-4"
              >
                <h4 className="font-semibold">Live Preview</h4>
                <p className="text-sm opacity-80">
                  Changes are applied in real-time
                </p>
              </GlassPanel>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Example 5: Performance Optimization
export const PerformanceExample: React.FC = () => {
  const { config, updatePerformance, getRecommended, getCompatibility } = useCustomization();
  const [selectedPreset, setSelectedPreset] = useState('Standard');

  const recommendedPreset = getRecommended();
  const compatibility = getCompatibility(selectedPreset);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Performance Optimization</h2>
      
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-800">Recommended Preset</h3>
        <p className="text-blue-700">
          Based on your device capabilities: <strong>{recommendedPreset}</strong>
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-4">Performance Settings</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Target FPS: {config.performance.targetFPS}
              </label>
              <input
                type="range"
                min="30"
                max="120"
                step="30"
                value={config.performance.targetFPS}
                onChange={(e) => updatePerformance({ targetFPS: parseInt(e.target.value) })}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Max Particles: {config.performance.maxParticles}
              </label>
              <input
                type="range"
                min="10"
                max="200"
                step="10"
                value={config.performance.maxParticles}
                onChange={(e) => updatePerformance({ maxParticles: parseInt(e.target.value) })}
                className="w-full"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="gpu-acceleration"
                checked={config.performance.enableGPUAcceleration}
                onChange={(e) => updatePerformance({ enableGPUAcceleration: e.target.checked })}
                className="mr-2"
              />
              <label htmlFor="gpu-acceleration" className="text-sm">
                Enable GPU Acceleration
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="battery-optimization"
                checked={config.performance.enableBatteryOptimization}
                onChange={(e) => updatePerformance({ enableBatteryOptimization: e.target.checked })}
                className="mr-2"
              />
              <label htmlFor="battery-optimization" className="text-sm">
                Enable Battery Optimization
              </label>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4">Compatibility Info</h3>
          
          <div className={`p-4 rounded-lg ${
            compatibility.compatible ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'
          }`}>
            <div className="flex items-center mb-2">
              <span className={`w-3 h-3 rounded-full mr-2 ${
                compatibility.compatible ? 'bg-green-500' : 'bg-yellow-500'
              }`} />
              <span className="font-medium">
                {compatibility.compatible ? 'Compatible' : 'Warnings'}
              </span>
            </div>
            
            {compatibility.warnings.length > 0 && (
              <ul className="text-sm space-y-1">
                {compatibility.warnings.map((warning, index) => (
                  <li key={index} className="text-yellow-700">
                    • {warning}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium mb-2">Current Performance</h4>
            <div className="text-sm space-y-1">
              <div>FPS Target: {config.performance.targetFPS}</div>
              <div>Max Particles: {config.performance.maxParticles}</div>
              <div>GPU Acceleration: {config.performance.enableGPUAcceleration ? 'On' : 'Off'}</div>
              <div>Battery Mode: {config.performance.enableBatteryOptimization ? 'On' : 'Off'}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="h-64 relative border rounded-lg overflow-hidden">
        <ParticleSystem
          count={Math.min(config.components.particles?.count || 30, config.performance.maxParticles || 50)}
          enablePerformanceMonitoring={true}
          onPerformanceUpdate={(fps, particleCount) => {
            // Performance monitoring callback
            console.log(`FPS: ${fps}, Particles: ${particleCount}`);
          }}
        />
      </div>
    </div>
  );
};

// Example 6: Configuration Import/Export
export const ImportExportExample: React.FC = () => {
  const { config, export: exportConfig, import: importConfig, reset } = useAnimationConfig();
  const [configText, setConfigText] = useState('');
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleExport = () => {
    const exported = exportConfig();
    setConfigText(exported);
  };

  const handleImport = () => {
    const success = importConfig(configText);
    setImportStatus(success ? 'success' : 'error');
    setTimeout(() => setImportStatus('idle'), 3000);
  };

  const handleReset = () => {
    reset();
    setConfigText('');
    setImportStatus('idle');
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Configuration Import/Export</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-4">Configuration Management</h3>
          
          <div className="space-y-4">
            <button
              onClick={handleExport}
              className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Export Current Configuration
            </button>

            <textarea
              value={configText}
              onChange={(e) => setConfigText(e.target.value)}
              placeholder="Paste configuration JSON here..."
              className="w-full h-32 p-3 border rounded resize-none font-mono text-sm"
            />

            <div className="flex gap-2">
              <button
                onClick={handleImport}
                disabled={!configText.trim()}
                className="flex-1 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:bg-gray-300"
              >
                Import Configuration
              </button>
              
              <button
                onClick={handleReset}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              >
                Reset to Defaults
              </button>
            </div>

            {importStatus !== 'idle' && (
              <div className={`p-3 rounded ${
                importStatus === 'success' 
                  ? 'bg-green-50 text-green-800 border border-green-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
                {importStatus === 'success' 
                  ? 'Configuration imported successfully!'
                  : 'Failed to import configuration. Please check the JSON format.'
                }
              </div>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4">Current Configuration</h3>
          
          <div className="bg-gray-50 p-4 rounded-lg">
            <pre className="text-xs overflow-auto max-h-64">
              {JSON.stringify(config, null, 2)}
            </pre>
          </div>
        </div>
      </div>

      <div className="h-64 relative border rounded-lg overflow-hidden">
        <ParticleSystem
          count={config.components.particles?.count}
          types={config.components.particles?.types}
          behavior={config.components.particles?.behavior}
          speed={config.components.particles?.speed}
        />
      </div>
    </div>
  );
};

// Main Examples Component
export const ConfigurationExamples: React.FC = () => {
  const [activeExample, setActiveExample] = useState('basic');

  const examples = [
    { id: 'basic', name: 'Basic Configuration', component: BasicConfigurationExample },
    { id: 'presets', name: 'Presets', component: PresetExample },
    { id: 'themes', name: 'Themes', component: ThemeExample },
    { id: 'advanced', name: 'Advanced Customization', component: AdvancedCustomizationExample },
    { id: 'performance', name: 'Performance', component: PerformanceExample },
    { id: 'import-export', name: 'Import/Export', component: ImportExportExample }
  ];

  const ActiveComponent = examples.find(ex => ex.id === activeExample)?.component || BasicConfigurationExample;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Animation Configuration Examples</h1>
      
      <div className="flex flex-wrap gap-2 mb-8">
        {examples.map((example) => (
          <button
            key={example.id}
            onClick={() => setActiveExample(example.id)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              activeExample === example.id
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 hover:bg-gray-200'
            }`}
          >
            {example.name}
          </button>
        ))}
      </div>

      <ActiveComponent />
    </div>
  );
};

export default ConfigurationExamples;