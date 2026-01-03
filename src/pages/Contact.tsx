import { useState, type FormEvent } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import './Contact.css';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('loading');

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('contact_messages')
        .insert([{
          ...formData,
          user_agent: navigator.userAgent
        }]);

      if (error) {
        setStatus('error');
        return;
      }
    }

    await new Promise(resolve => setTimeout(resolve, 1000));
    setStatus('success');
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <div className="contact-page">
      <div className="contact-card">
        <div className="contact-card__header">
          <span className="contact-card__title">Get in Touch</span>
        </div>
        
        <div className="contact-card__content">
          <p className="contact-card__text">
            Have a project in mind or just want to say hi? 
            Feel free to reach out. I'd love to hear from you!
          </p>
          
          <div className="contact-card__details">
            <div className="contact-card__item">
              <span className="contact-card__icon">📧</span>
              <div>
                <h3>Email</h3>
                <p>hello@nacht.dev</p>
              </div>
            </div>
            <div className="contact-card__item">
              <span className="contact-card__icon">📍</span>
              <div>
                <h3>Location</h3>
                <p>Philippines</p>
              </div>
            </div>
            <div className="contact-card__item">
              <span className="contact-card__icon">💼</span>
              <div>
                <h3>Availability</h3>
                <p>Open for freelance</p>
              </div>
            </div>
          </div>
        </div>

        <form className="contact-card__form" onSubmit={handleSubmit}>
          <div className="contact-card__form-group">
            <label htmlFor="name">Name</label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              placeholder="Your name"
            />
          </div>

          <div className="contact-card__form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              placeholder="your@email.com"
            />
          </div>

          <div className="contact-card__form-group">
            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              required
              placeholder="Your message..."
              rows={5}
            />
          </div>

          <button 
            type="submit" 
            className="contact-card__button"
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Sending...' : 'Send Message'}
          </button>

          {status === 'success' && (
            <p className="contact-card__status contact-card__status--success">
              Message sent successfully! I'll get back to you soon.
            </p>
          )}

          {status === 'error' && (
            <p className="contact-card__status contact-card__status--error">
              Something went wrong. Please try again.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
