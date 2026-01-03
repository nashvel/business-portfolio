import { useEffect, useRef } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StaggeredMenu from './StaggeredMenu';
import Waves from './Waves';
import DotGrid from './DotGrid';
import Footer from './Footer';
import BottomNav from './BottomNav';
import gsap from 'gsap';
import './Layout.css';

export default function Layout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);

  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.fromTo(headerRef.current, { y: -100, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' });
      tl.fromTo(logoRef.current, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.7)' }, '-=0.3');
      tl.fromTo('.nav-desktop > *', { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.08, ease: 'power2.out' }, '-=0.2');
    });
    return () => ctx.revert();
  }, []);

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const menuItems = user
    ? [
        { label: 'Home', link: '/' },
        { label: 'Pricing', link: '/pricing' },
        { label: 'Dashboard', link: '/admin' },
        { label: 'Logout', link: '#', onClick: handleLogout }
      ]
    : [
        { label: 'Home', link: '/' },
        { label: 'Pricing', link: '/pricing' },
        { label: 'Sign In', link: '/auth' }
      ];

  return (
    <div className="layout">
      {isAdminRoute ? (
        <DotGrid
          dotSize={3}
          gap={22}
          baseColor="#d9d9d9"
          activeColor="#a3a3a3"
          proximity={80}
          speedTrigger={200}
          shockRadius={120}
          shockStrength={1.5}
          returnDuration={2}
        />
      ) : (
        <Waves lineColor="rgba(99, 102, 241, 0.15)" backgroundColor="#ffffff" waveAmpX={40} waveAmpY={20} />
      )}
      
      <StaggeredMenu
        position="right"
        colors={['#ffffff', '#f5f5f5']}
        items={menuItems}
        logoLink="/"
        logoText="Nacht"
        menuButtonColor="#1a1a2e"
        openMenuButtonColor="#f5f5f5"
        accentColor="#6366f1"
        changeMenuColorOnOpen={false}
        isFixed={true}
        closeOnClickAway={true}
      />

      <header className="header" ref={headerRef}>
        <Link to="/" className="logo" ref={logoRef}>Nacht</Link>
        <nav className="nav-desktop">
          <Link to="/services">Services</Link>
          <Link to="/projects">Projects</Link>
          <Link to="/contact">Contact</Link>
          {user ? (
            <>
              <Link to="/admin">Dashboard</Link>
              <button onClick={handleLogout} className="btn-logout">Logout</button>
            </>
          ) : (
            <Link to="/auth" className="btn-signin">Sign In</Link>
          )}
        </nav>
      </header>

      <main className="main-content">
        <Outlet />
      </main>
      {!isAdminRoute && <Footer key={location.pathname} />}
      <BottomNav />
    </div>
  );
}
