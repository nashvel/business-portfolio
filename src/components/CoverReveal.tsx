import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './CoverReveal.css';

gsap.registerPlugin(ScrollTrigger);

interface CoverRevealProps {
  children: ReactNode;
  coverColor?: string;
  duration?: number;
  delay?: number;
  className?: string;
  as?: 'h2' | 'h3' | 'p' | 'div' | 'span';
}

const CoverReveal = ({
  children,
  coverColor,
  duration = 1,
  delay = 0,
  className = '',
  as: Tag = 'div'
}: CoverRevealProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const cover = el.querySelector('.cover-reveal-cover') as HTMLElement;
    const content = el.querySelector('.cover-reveal-content') as HTMLElement;
    const inner = el.querySelector('.cover-reveal-inner') as HTMLElement;

    if (!cover || !content || !inner) return;

    inner.style.overflow = 'hidden';

    const resetState = () => {
      if (tlRef.current) tlRef.current.kill();
      gsap.set(content, { opacity: 0 });
      gsap.set(cover, { left: '-100%', display: 'block' });
    };

    const playAnimation = () => {
      resetState();
      tlRef.current = gsap.timeline({ delay });
      tlRef.current
        .to(cover, { left: '0%', duration: duration * 0.5, ease: 'expo.inOut' })
        .set(content, { opacity: 1 })
        .to(cover, { left: '100%', duration: duration * 0.5, ease: 'expo.inOut' })
        .set(cover, { display: 'none' });
    };

    resetState();

    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      end: 'bottom 15%',
      onEnter: playAnimation,
      onEnterBack: playAnimation,
      onLeave: resetState,
      onLeaveBack: resetState
    });

    return () => {
      if (tlRef.current) tlRef.current.kill();
      ScrollTrigger.getAll().forEach(t => {
        if (t.trigger === el) t.kill();
      });
    };
  }, [duration, delay]);

  return (
    <div ref={containerRef} className={`cover-reveal ${className}`}>
      <span className="cover-reveal-inner">
        <span className="cover-reveal-cover" style={coverColor ? { backgroundColor: coverColor } : undefined} />
        <Tag className="cover-reveal-content">{children}</Tag>
      </span>
    </div>
  );
};

export default CoverReveal;
