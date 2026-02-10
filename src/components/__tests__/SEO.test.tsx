import { render } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import SEO from '../SEO';

const renderWithHelmet = (component: React.ReactElement) => {
  return render(
    <HelmetProvider>
      {component}
    </HelmetProvider>
  );
};

describe('SEO Component', () => {
  it('renders with default values', () => {
    const { container } = renderWithHelmet(<SEO />);
    
    // Check if SEO component renders without errors
    expect(container).toBeInTheDocument();
  });

  it('renders with custom title', () => {
    const { container } = renderWithHelmet(<SEO title="Custom Title" />);
    
    // Check if SEO component renders without errors
    expect(container).toBeInTheDocument();
  });

  it('renders with custom description', () => {
    const customDescription = 'Custom description for testing';
    const { container } = renderWithHelmet(<SEO description={customDescription} />);
    
    // Check if SEO component renders without errors
    expect(container).toBeInTheDocument();
  });

  it('renders with custom URL', () => {
    const customUrl = '/custom-page';
    const { container } = renderWithHelmet(<SEO url={customUrl} />);
    
    // Check if SEO component renders without errors
    expect(container).toBeInTheDocument();
  });
});