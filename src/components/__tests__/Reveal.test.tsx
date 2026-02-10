import { render, screen } from '@testing-library/react';
import { FadeIn, SlideInLeft, SlideInRight } from '../Reveal';

// Mock framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  useInView: () => true,
  useAnimation: () => ({
    start: vi.fn(),
  }),
}));

describe('Reveal Components', () => {
  it('renders FadeIn component with children', () => {
    render(
      <FadeIn>
        <div>Test content</div>
      </FadeIn>
    );

    expect(screen.getByText('Test content')).toBeInTheDocument();
  });

  it('renders SlideInLeft component with children', () => {
    render(
      <SlideInLeft>
        <div>Slide left content</div>
      </SlideInLeft>
    );

    expect(screen.getByText('Slide left content')).toBeInTheDocument();
  });

  it('renders SlideInRight component with children', () => {
    render(
      <SlideInRight>
        <div>Slide right content</div>
      </SlideInRight>
    );

    expect(screen.getByText('Slide right content')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(
      <FadeIn className="custom-class">
        <div>Test content</div>
      </FadeIn>
    );

    const container = screen.getByText('Test content').parentElement;
    expect(container).toHaveClass('custom-class');
  });
});