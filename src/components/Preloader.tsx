import { useEffect, useState, useRef } from 'react';
import './Preloader.css';

const MANGA_IMAGES = [
  'https://framerusercontent.com/images/60WFyLJ6VUSYz2jEX5c0dghYno.jpg',
  'https://framerusercontent.com/images/76XR3qv5HjBJ0tFh7VIQNclsU.jpg',
  'https://framerusercontent.com/images/aSoqCEzAW7Dg5a39u7gKI48Xg68.jpg',
  'https://framerusercontent.com/images/bZVhGfHwTc5SL1E7fjzgs2mm9vM.jpg',
  'https://framerusercontent.com/images/hdvDykpayUSLiV9gfpzLkFfOrA.jpg',
  'https://framerusercontent.com/images/hGcIBh8H9QKrTPZWYSFcrWwnJWI.jpg',
  'https://framerusercontent.com/images/iyaR00wSSYlIbt1Sqa5CvCKQ6po.jpg',
  'https://framerusercontent.com/images/kUU8QYOfMFTDUuu8JfcD7ZsRKd0.jpg',
  'https://framerusercontent.com/images/MshRmVx3q2zDBYBFu9urUeu22I.jpg',
  'https://framerusercontent.com/images/o9pX6nzeOf1zUi02jb3X2W4Fdzw.jpg',
  'https://framerusercontent.com/images/Rqa6FZ6bvPCGAbGqF4nE5UUHQ.jpg',
  'https://framerusercontent.com/images/S1wFt1Z837LEJuFah0OHLyHM0.jpg',
];

export default function Preloader() {
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<'scattered' | 'zooming' | 'done'>('scattered');
  const centerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('');
  
  const centerIndex = 5;

  useEffect(() => {
    const zoomTimer = setTimeout(() => {
      // Calculate transform to move center image to screen center and scale to fill viewport
      if (centerRef.current) {
        const rect = centerRef.current.getBoundingClientRect();
        const imageCenterX = rect.left + rect.width / 2;
        const imageCenterY = rect.top + rect.height / 2;
        const screenCenterX = window.innerWidth / 2;
        const screenCenterY = window.innerHeight / 2;
        
        const translateX = screenCenterX - imageCenterX;
        // Add offset to move image up to match bg position (fills header)
        const translateY = (screenCenterY - imageCenterY) - 20;
        
        // Calculate scale to fill viewport (cover behavior)
        const scaleX = window.innerWidth / rect.width;
        const scaleY = window.innerHeight / rect.height;
        const scale = Math.max(scaleX, scaleY);
        
        setTransform(`translate(${translateX}px, ${translateY}px) scale(${scale})`);
      }
      setPhase('zooming');
    }, 1800);

    const doneTimer = setTimeout(() => {
      setPhase('done');
    }, 3800);

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, 4600);

    return () => {
      clearTimeout(zoomTimer);
      clearTimeout(doneTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={`preloader ${phase}`}>
      <div className="preloader-grid">
        {MANGA_IMAGES.map((src, idx) => {
          const isCenter = idx === centerIndex;
          
          return (
            <div
              key={idx}
              ref={isCenter ? centerRef : null}
              className={`preloader-image ${isCenter ? 'center-image' : ''}`}
              style={{ 
                '--delay': `${idx * 0.05}s`,
                ...(isCenter && phase !== 'scattered' ? { transform } : {})
              } as React.CSSProperties}
            >
              <img src={src} alt="" draggable={false} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
