import { useEffect, useRef, type ReactNode } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './ScrollStack.css';

gsap.registerPlugin(ScrollTrigger);

interface ScrollStackProps {
  children: ReactNode;
  totalHeight?: string;
  topPosition?: string;
}

interface ScrollStackItemProps {
  children: ReactNode;
  index: number;
}

export function ScrollStackItem({ children, index }: ScrollStackItemProps) {
  return (
    <div className="scroll-stack-item" style={{ '--index': index } as React.CSSProperties}>
      {children}
    </div>
  );
}

export default function ScrollStack({ children, totalHeight = '300vh', topPosition = '5vh' }: ScrollStackProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.07 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    const container = containerRef.current;
    if (!container) return;

    const items = container.querySelectorAll('.scroll-stack-item');
    items.forEach((item, i) => {
      gsap.set(item, { y: i === 0 ? 0 : window.innerHeight });
      if (i > 0) {
        gsap.to(item, {
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: () => `top+=${(i * window.innerHeight) / 2} top`,
            end: () => `top+=${((i + 1) * window.innerHeight) / 2} top`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      }
    });

    return () => {
      lenis.destroy();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <div className="scroll-stack-wrapper" style={{ height: totalHeight }}>
      <div className="scroll-stack-container" ref={containerRef} style={{ top: topPosition }}>
        {children}
      </div>
    </div>
  );
}
