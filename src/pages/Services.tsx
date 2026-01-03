import { Link } from 'react-router-dom';
import './Services.css';

const services = [
  {
    icon: '🤖',
    title: 'AI-Powered Web Apps',
    description: 'Custom web applications with integrated AI capabilities - chatbots, content generation, data analysis, and more.',
    features: ['ChatGPT Integration', 'Custom AI Models', 'Smart Automation', 'Data Analytics'],
  },
  {
    icon: '🛒',
    title: 'E-Commerce Systems',
    description: 'Full-featured online stores with payment processing, inventory management, and customer portals.',
    features: ['Payment Gateway', 'Inventory System', 'Order Management', 'Customer Dashboard'],
  },
  {
    icon: '📊',
    title: 'Business Management',
    description: 'Custom CRM, ERP, and business management systems tailored to your workflow.',
    features: ['CRM Integration', 'Workflow Automation', 'Reporting & Analytics', 'Team Collaboration'],
  },
  {
    icon: '📱',
    title: 'Mobile Applications',
    description: 'Cross-platform mobile apps for iOS and Android with modern UI/UX.',
    features: ['React Native', 'Flutter', 'Push Notifications', 'Offline Support'],
  },
  {
    icon: '🔗',
    title: 'API Development',
    description: 'Robust REST and GraphQL APIs for your applications and third-party integrations.',
    features: ['REST & GraphQL', 'Authentication', 'Rate Limiting', 'Documentation'],
  },
  {
    icon: '☁️',
    title: 'Cloud Solutions',
    description: 'Cloud infrastructure setup, migration, and optimization for scalability.',
    features: ['AWS/GCP/Azure', 'CI/CD Pipelines', 'Auto Scaling', 'Security'],
  },
];

export default function Services() {
  return (
    <div className="services-page">
      <section className="services-hero">
        <h1>Build Your System with AI</h1>
        <p>
          I create custom software solutions powered by modern technology and AI.
          From concept to deployment, get a system tailored to your needs.
        </p>
        <Link to="/pricing" className="cta-button">
          View Pricing Plans →
        </Link>
      </section>

      <section className="services-grid">
        {services.map((service) => (
          <div key={service.title} className="service-card">
            <span className="service-icon">{service.icon}</span>
            <h3>{service.title}</h3>
            <p>{service.description}</p>
            <ul className="feature-list">
              {service.features.map((feature) => (
                <li key={feature}>✓ {feature}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="process-section">
        <h2>How It Works</h2>
        <div className="process-steps">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Choose a Plan</h3>
            <p>Select a pricing plan that fits your project scope and budget.</p>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>Sign Contract</h3>
            <p>Review and digitally sign the service agreement with project details.</p>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>Make Payment</h3>
            <p>Secure payment processing before development begins.</p>
          </div>
          <div className="step">
            <div className="step-number">4</div>
            <h3>Development</h3>
            <p>I build your system with regular updates and communication.</p>
          </div>
          <div className="step">
            <div className="step-number">5</div>
            <h3>Delivery</h3>
            <p>Receive your completed system with documentation and support.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
