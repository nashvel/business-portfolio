import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Mail, MapPin, Briefcase, Code, Users, Clock, ThumbsUp, User, Music, Send } from 'lucide-react';
import LogoLoop from '../components/LogoLoop';
import GlassIcon from '../components/GlassIcon';
import CoverReveal from '../components/CoverReveal';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import './Home.css';

gsap.registerPlugin(ScrollTrigger);

const stats = [
  { number: 54, label: 'Personal Projects', suffix: '+', icon: Code, color: 'indigo' },
  { number: 8, label: 'Client Projects', suffix: '', icon: Users, color: 'green' },
  { number: 3, label: 'Years Experience', suffix: '+', icon: Clock, color: 'orange' },
  { number: 100, label: 'Satisfied Clients', suffix: '%', icon: ThumbsUp, color: 'pink' },
];

export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const experienceRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLElement>(null);
  const [experienceVisible, setExperienceVisible] = useState(false);
  const [counters, setCounters] = useState(stats.map(() => 0));
  
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero entrance animation with reveal effect
      const heroElements = [nameRef.current, titleRef.current, taglineRef.current, buttonsRef.current];
      heroElements.forEach((el, i) => {
        if (!el) return;
        gsap.fromTo(el,
          { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
          { clipPath: 'inset(0 0% 0 0)', opacity: 1, duration: 1, delay: i * 0.15, ease: 'expo.out' }
        );
      });

      // Services cards stagger with reveal
      ScrollTrigger.batch('.service-card', {
        onEnter: (elements) => {
          gsap.fromTo(elements,
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'expo.out' }
          );
        },
        start: 'top 85%',
        once: true
      });

      // Stat cards reveal
      ScrollTrigger.batch('.stat-card', {
        onEnter: (elements) => {
          gsap.fromTo(elements,
            { clipPath: 'inset(100% 0 0 0)', opacity: 0, scale: 0.9 },
            { clipPath: 'inset(0% 0 0 0)', opacity: 1, scale: 1, duration: 0.8, stagger: 0.1, ease: 'back.out(1.7)' }
          );
        },
        start: 'top 85%',
        once: true
      });

      ScrollTrigger.batch('.contact-info, .contact-form', {
        onEnter: (elements) => {
          gsap.fromTo(elements,
            { clipPath: 'inset(0 0 100% 0)', opacity: 0, y: 30 },
            { clipPath: 'inset(0 0 0% 0)', opacity: 1, y: 0, duration: 1, stagger: 0.2, ease: 'expo.out' }
          );
        },
        start: 'top 85%',
        once: true
      });

      // Glass icons pop animation
      ScrollTrigger.batch('.contact-item .glass-icon', {
        onEnter: (elements) => {
          gsap.fromTo(elements,
            { scale: 0, rotation: -180 },
            { scale: 1, rotation: 0, duration: 0.6, stagger: 0.15, ease: 'back.out(2)' }
          );
        },
        start: 'top 80%',
        once: true
      });
    });

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setExperienceVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    if (experienceRef.current) observer.observe(experienceRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!experienceVisible) return;
    const duration = 2000;
    const steps = 60;
    const interval = duration / steps;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      const eased = 1 - Math.pow(1 - progress, 3);
      setCounters(stats.map(s => Math.round(s.number * eased)));
      if (step >= steps) clearInterval(timer);
    }, interval);
    return () => clearInterval(timer);
  }, [experienceVisible]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('contact_messages').insert([formData]);
      if (error) { setStatus('error'); return; }
    }
    await new Promise(r => setTimeout(r, 1000));
    setStatus('success');
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <div className="home">
      {/* Hero Section with Waves Background */}
      <div className="hero-wrapper">
        <section className="hero" ref={heroRef}>
          <div className="hero-content">
            <span className="greeting">Hi, I'm</span>
            <h1 className="name" ref={nameRef}>Nacht</h1>
            <h2 className="title" ref={titleRef}>Full Stack Developer</h2>
            <p className="tagline" ref={taglineRef}>I build beautiful, responsive, and user-friendly web applications with modern technologies.</p>
            <div className="hero-buttons" ref={buttonsRef}>
              <Link to="/pricing" className="btn btn-primary">View Pricing</Link>
            </div>
          </div>
        </section>
        <div className="v-divider"></div>
      </div>

      {/* Content Section */}
      <div className="content-section">
        <LogoLoop
        logos={[
          { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg', alt: 'React' },
          { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg', alt: 'TypeScript' },
          { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/laravel/laravel-original.svg', alt: 'Laravel' },
          { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/php/php-original.svg', alt: 'PHP' },
          { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg', alt: 'Node.js' },
          { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flutter/flutter-original.svg', alt: 'Flutter' },
          { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dart/dart-original.svg', alt: 'Dart' },
          { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg', alt: 'PostgreSQL' },
          { src: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/supabase/supabase-original.svg', alt: 'Supabase' },
        ]}
        speed={60}
        gap={48}
        logoHeight={48}
        pauseOnHover
        scaleOnHover
        fadeOut
        fadeOutColor="transparent"
      />

      {/* About Section */}
      <section id="about" className="about-section" ref={aboutRef}>
        <div className="about-card">
          <div className="about-card__header">
            <span className="about-card__title">About Me</span>
            <span className="about-card__subtitle">Get to know me better</span>
          </div>
          <div className="about-card__content">
            <div className="about-card__profile">
              <img src="/person_1.jpg" alt="Nacht" className="about-card__avatar" />
              <div>
                <h3 className="about-card__name">Nacht</h3>
                <p className="about-card__role">Full Stack Software Developer</p>
              </div>
            </div>
            <p className="about-card__text">Hello! I'm Nacht, a full stack software developer passionate about creating elegant solutions to complex problems. I specialize in building modern web applications that combine beautiful design with robust functionality.</p>
            <p className="about-card__text">My journey in software development has equipped me with expertise in both front-end and back-end technologies. I enjoy working with modern frameworks and tools to create responsive, user-friendly applications.</p>
            <a href="#contact" className="about-card__button">Get in Touch</a>
          </div>
          <span className="about-card__decor"><User size={20} /></span>
        </div>
      </section>

      {/* Spotify Section */}
      <section className="spotify-section">
        <div className="spotify-card">
          <div className="spotify-card__header">
            <span className="spotify-card__title">My Playlist</span>
            <span className="spotify-card__subtitle">What I'm listening to</span>
          </div>
          <div className="spotify-card__content">
            <iframe
              src="https://open.spotify.com/embed/playlist/5l34vo1Pij09t6qG5swHtV?utm_source=generator&theme=0"
              width="100%"
              height="152"
              frameBorder="0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
              className="spotify-embed"
            />
          </div>
          <span className="spotify-card__decor"><Music size={20} /></span>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="services-section">
        <CoverReveal as="h2" className="section-heading">Services</CoverReveal>
        <CoverReveal as="p" className="section-subtitle-wrap" delay={0.2}>What I can do for you</CoverReveal>
        <div className="services-grid">
          <div className="service-card">
            <div className="service-card__icon"><img src="/service-icon-7.svg" alt="Marketing" /></div>
            <h3 className="service-card__title">Marketing</h3>
            <p className="service-card__text">Strategic digital marketing services including social media management, content strategy, email campaigns, and brand positioning.</p>
          </div>
          <div className="service-card">
            <div className="service-card__icon"><img src="/service-icon-6.svg" alt="Photography" /></div>
            <h3 className="service-card__title">Photography</h3>
            <p className="service-card__text">Professional photography services for products, portraits, events, and commercial projects optimized for web and print.</p>
          </div>
          <div className="service-card">
            <div className="service-card__icon"><img src="/service-icon-1.svg" alt="Web Design" /></div>
            <h3 className="service-card__title">Web Design</h3>
            <p className="service-card__text">Modern, responsive web design that combines aesthetics with functionality. Clean layouts and engaging visual experiences.</p>
          </div>
          <div className="service-card">
            <div className="service-card__icon"><img src="/service-icon-8.svg" alt="App Development" /></div>
            <h3 className="service-card__title">App Development</h3>
            <p className="service-card__text">Full-stack application development for web and mobile platforms using modern frameworks and best practices.</p>
          </div>
          <div className="service-card">
            <div className="service-card__icon"><img src="/service-icon-4.svg" alt="Search Ranking" /></div>
            <h3 className="service-card__title">Search Ranking</h3>
            <p className="service-card__text">SEO optimization services to improve your website's visibility. Technical SEO, keyword research, and content optimization.</p>
          </div>
          <div className="service-card">
            <div className="service-card__icon"><img src="/service-icon-5.svg" alt="Branding" /></div>
            <h3 className="service-card__title">Branding</h3>
            <p className="service-card__text">Comprehensive brand identity development including logo design, color schemes, typography, and brand guidelines.</p>
          </div>
        </div>
      </section>

      {/* Experience Section */}
      <section id="experience" className={`experience-section ${experienceVisible ? 'visible' : ''}`} ref={experienceRef}>
        <CoverReveal as="h2" className="section-heading">My Experience</CoverReveal>
        <CoverReveal as="p" className="section-subtitle-wrap" delay={0.2}>Building digital solutions that make a difference</CoverReveal>
        <div className="stats-grid">
          {stats.map((stat, i) => (
            <div key={stat.label} className="stat-card">
              <GlassIcon icon={<stat.icon size={24} />} color={stat.color} />
              <span className="stat-number">{counters[i]}{stat.suffix}</span>
              <span className="stat-label">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="contact-section" ref={contactRef}>
        <div className="contact-card">
          <div className="contact-card__header">
            <span className="contact-card__title">Get in Touch</span>
            <span className="contact-card__subtitle">Let's work together</span>
          </div>
          <div className="contact-card__content">
            <p className="contact-card__text">Have a project in mind? Feel free to reach out!</p>
            <div className="contact-card__details">
              <div className="contact-card__item"><span className="contact-card__icon"><Mail size={18} /></span><div><h3>Email</h3><p>hello@nacht.dev</p></div></div>
              <div className="contact-card__item"><span className="contact-card__icon"><MapPin size={18} /></span><div><h3>Location</h3><p>Philippines</p></div></div>
              <div className="contact-card__item"><span className="contact-card__icon"><Briefcase size={18} /></span><div><h3>Availability</h3><p>Open for freelance</p></div></div>
            </div>
          </div>
          <form className="contact-card__form" onSubmit={handleSubmit}>
            <div className="contact-card__form-group">
              <label htmlFor="name">Name</label>
              <input type="text" id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required placeholder="Your name" />
            </div>
            <div className="contact-card__form-group">
              <label htmlFor="email">Email</label>
              <input type="email" id="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required placeholder="your@email.com" />
            </div>
            <div className="contact-card__form-group contact-card__form-group--full">
              <label htmlFor="message">Message</label>
              <textarea id="message" value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} required placeholder="Your message..." rows={4} />
            </div>
            <button type="submit" className="contact-card__button" disabled={status === 'loading'}>{status === 'loading' ? 'Sending...' : 'Send Message'}</button>
            {status === 'success' && <p className="contact-card__status contact-card__status--success">Message sent! I'll get back to you soon.</p>}
            {status === 'error' && <p className="contact-card__status contact-card__status--error">Something went wrong. Please try again.</p>}
          </form>
          <span className="contact-card__decor"><Send size={20} /></span>
        </div>
      </section>
      </div>
    </div>
  );
}
