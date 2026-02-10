import '@testing-library/jest-dom';
import { vi } from 'vitest';
import React from 'react';

// Mock i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: {
      language: 'en',
      changeLanguage: vi.fn(),
    },
  }),
}));

// Mock Three.js components to avoid WebGL issues in tests
vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: React.ReactNode }) => React.createElement('div', { 'data-testid': 'canvas' }, children),
  useFrame: vi.fn(),
}));

vi.mock('@react-three/drei', () => ({
  Stars: () => React.createElement('div', { 'data-testid': 'stars' }),
  Float: ({ children }: { children: React.ReactNode }) => React.createElement('div', { 'data-testid': 'float' }, children),
  Sparkles: () => React.createElement('div', { 'data-testid': 'sparkles' }),
}));

// Mock window.scrollTo
Object.defineProperty(window, 'scrollTo', {
  value: vi.fn(),
  writable: true,
});