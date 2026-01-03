import { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import './BubblePills.css';

interface PillItem {
  label: string;
  href?: string;
  rotation?: number;
  hoverStyles?: {
    bgColor?: string;
    textColor?: string;
  };
}

interface BubblePillsProps {
  items?: PillItem[];
  pillBg?: string;
  pillColor?: string;
}

export default function BubblePills({
  items = [],
  pillBg = '#fff',
  pillColor = '#111',
}: BubblePillsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bubblesRef = useRef<(HTMLAnchorElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) animateFallIn();
          else animateFallOut();
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const animateFallIn = () => {
    const bubbles = bubblesRef.current.filter(Boolean);
    const labels = labelRefs.current.filter(Boolean);
    if (!bubbles.length) return;

    gsap.killTweensOf(bubbles);
    gsap.killTweensOf(labels);

    bubbles.forEach((bubble, i) => {
      gsap.fromTo(bubble,
        { y: -100, opacity: 0, scale: 0.8, rotation: gsap.utils.random(-20, 20) },
        { y: 0, opacity: 1, scale: 1, rotation: gsap.utils.random(-12, 12), duration: 0.8, delay: i * 0.1, ease: 'bounce.out' }
      );
      if (labels[i]) {
        gsap.fromTo(labels[i], { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, delay: i * 0.1 + 0.2, ease: 'power2.out' });
      }
    });
  };

  const animateFallOut = () => {
    const bubbles = bubblesRef.current.filter(Boolean);
    const labels = labelRefs.current.filter(Boolean);
    if (!bubbles.length) return;

    gsap.killTweensOf(bubbles);
    gsap.killTweensOf(labels);

    bubbles.forEach((bubble, i) => {
      gsap.to(bubble, { y: 150, opacity: 0, scale: 0.8, rotation: gsap.utils.random(-15, 15), duration: 0.5, delay: i * 0.05, ease: 'power2.in' });
      if (labels[i]) gsap.to(labels[i], { y: 20, opacity: 0, duration: 0.3, delay: i * 0.05, ease: 'power2.in' });
    });
  };

  return (
    <div ref={containerRef} className="bubble-pills">
      <ul className="pill-list">
        {items.map((item, idx) => (
          <li key={idx} className="pill-col">
            <a
              href={item.href || '#'}
              className="pill-link"
              style={{
                '--item-rot': `${item.rotation ?? 0}deg`,
                '--pill-bg': pillBg,
                '--pill-color': pillColor,
                '--hover-bg': item.hoverStyles?.bgColor || '#f3f4f6',
                '--hover-color': item.hoverStyles?.textColor || pillColor
              } as React.CSSProperties}
              ref={(el) => { bubblesRef.current[idx] = el; }}
              onClick={(e) => { if (!item.href || item.href === '#') e.preventDefault(); }}
            >
              <span className="pill-label" ref={(el) => { labelRefs.current[idx] = el; }}>{item.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
