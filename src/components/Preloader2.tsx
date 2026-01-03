import { useEffect, useState } from 'react';
import './Preloader2.css';

export default function Preloader2() {
  const [visible, setVisible] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setFadeOut(true);
    }, 2500);

    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, 3300);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={`preloader2 ${fadeOut ? 'fade-out' : ''}`}>
      <div className="stars-container">
        <div className="crack crack1"></div>
        <div className="crack crack2"></div>
        <div className="crack crack3"></div>
        <div className="crack crack4"></div>
        <div className="crack crack5"></div>
      </div>
    </div>
  );
}
