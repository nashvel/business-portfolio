import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import ElectricBorder from '../components/ElectricBorder';
import './Pricing.css';

type PackageType = 'student' | 'business' | 'company';
type AppType = 'web' | 'desktop' | 'mobile' | null;
type MobileStep = 1 | 2 | 3;

interface Feature {
  id: string;
  name: string;
  price: { student: number; business: number; company: number };
}

const basePrice = { student: 0, business: 0, company: 0 };

const features: Feature[] = [
  { id: 'frontend', name: 'Frontend Development', price: { student: 800, business: 2000, company: 5000 } },
  { id: 'backend', name: 'Backend Development', price: { student: 500, business: 2000, company: 5000 } },
  { id: 'api', name: 'API Development', price: { student: 300, business: 1200, company: 3000 } },
  { id: 'deployment', name: 'Deployment & CI/CD', price: { student: 500, business: 1500, company: 3000 } },
  { id: 'ai', name: 'AI Integration', price: { student: 400, business: 2000, company: 5000 } },
  { id: 'pwa', name: 'PWA Support', price: { student: 300, business: 1000, company: 2500 } },
  { id: 'mobile', name: 'Mobile App', price: { student: 2000, business: 5000, company: 15000 } },
  { id: 'logo', name: 'Logo Design', price: { student: 200, business: 500, company: 1000 } },
  { id: 'seo', name: 'SEO Optimization', price: { student: 200, business: 800, company: 2000 } },
  { id: 'custom', name: 'Custom Feature', price: { student: 0, business: 0, company: 0 } },
];

const webStacks = [
  { id: 'laravel-blade', name: 'Laravel + Blade + MySQL', default: true, type: 'fullstack' },
  { id: 'laravel-vue', name: 'Laravel + Vue + MySQL', default: true, type: 'fullstack' },
  { id: 'laravel-react', name: 'Laravel + React', default: false, type: 'fullstack' },
  { id: 'codeigniter-react', name: 'CodeIgniter + React', default: false, type: 'fullstack' },
  { id: 'custom-stack', name: 'Custom Stack', default: false, type: 'fullstack' },
];

const frontendStacks = [
  { id: 'react', name: 'React', default: true, type: 'frontend' },
  { id: 'vue', name: 'Vue.js', default: false, type: 'frontend' },
  { id: 'blade', name: 'Blade (Laravel)', default: false, type: 'frontend' },
  { id: 'html-css', name: 'HTML/CSS/JS', default: false, type: 'frontend' },
  { id: 'custom-frontend', name: 'Custom', default: false, type: 'frontend' },
];

const backendStacks = [
  { id: 'laravel', name: 'Laravel (PHP)', default: true, type: 'backend' },
  { id: 'codeigniter', name: 'CodeIgniter (PHP)', default: false, type: 'backend' },
  { id: 'nodejs', name: 'Node.js', default: false, type: 'backend' },
  { id: 'python-django', name: 'Python (Django)', default: false, type: 'backend' },
  { id: 'custom-backend', name: 'Custom', default: false, type: 'backend' },
];

const desktopStacks = [
  { id: 'python', name: 'Python (Tkinter/PyQt)', default: false, type: 'desktop' },
  { id: 'flutter-desktop', name: 'Flutter Desktop', default: false, type: 'desktop' },
];

const mobileStacks = [
  { id: 'react-native', name: 'React Native', default: false, type: 'mobile' },
  { id: 'kotlin', name: 'Kotlin (Android)', default: false, type: 'mobile' },
  { id: 'flutter-mobile', name: 'Flutter', default: false, type: 'mobile' },
];

const packageInfo = {
  student: { name: 'Student', description: 'For students & personal projects', delivery: '3-7 days', revisions: 2 },
  business: { name: 'Business', description: 'For small to medium businesses', delivery: '7-14 days', revisions: 4 },
  company: { name: 'Company', description: 'For large organizations', delivery: '14-30 days', revisions: 8 },
};

export default function Pricing() {
  const navigate = useNavigate();
  const [selectedPackage, setSelectedPackage] = useState<PackageType>('student');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(['frontend', 'backend']);
  const [customDescription, setCustomDescription] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [appType, setAppType] = useState<AppType>(null);
  const [selectedStack, setSelectedStack] = useState('');
  const [mobileStep, setMobileStep] = useState<MobileStep>(1);

  const toggleFeature = (featureId: string) => {
    setSelectedFeatures(prev =>
      prev.includes(featureId) ? prev.filter(f => f !== featureId) : [...prev, featureId]
    );
  };

  const calculateTotal = () => {
    const featuresTotal = selectedFeatures.reduce((sum, fId) => {
      const feature = features.find(f => f.id === fId);
      return sum + (feature?.price[selectedPackage] || 0);
    }, 0);
    return basePrice[selectedPackage] + featuresTotal;
  };

  const handleGetStarted = () => {
    setShowModal(true);
    setAppType(null);
    setSelectedStack('');
  };

  const handleProceed = () => {
    const params = new URLSearchParams({
      package: selectedPackage,
      features: selectedFeatures.join(','),
      total: total.toString(),
      custom: customDescription,
      appType: appType || 'web',
      stack: selectedStack,
    });
    navigate(`/order/custom?${params.toString()}`);
  };

  const getStackOptions = () => {
    const hasFrontend = selectedFeatures.includes('frontend');
    const hasBackend = selectedFeatures.includes('backend');
    if (appType === 'web') {
      if (hasFrontend && hasBackend) return webStacks;
      if (hasFrontend && !hasBackend) return frontendStacks;
      if (!hasFrontend && hasBackend) return backendStacks;
      return webStacks;
    }
    if (appType === 'desktop') return desktopStacks;
    if (appType === 'mobile') return mobileStacks;
    return [];
  };

  const total = calculateTotal();
  const info = packageInfo[selectedPackage];

  return (
    <div className="pricing-page">
      <div className="pricing-header">
        <h1>Build Your Package</h1>
        <p>Select your package type and choose the features you need</p>
      </div>

      {/* Mobile Step Wizard */}
      <div className="mobile-wizard">
        <div className="step-indicator">
          <div className={`step-dot ${mobileStep >= 1 ? 'active' : ''}`}>1</div>
          <div className={`step-line ${mobileStep >= 2 ? 'active' : ''}`}></div>
          <div className={`step-dot ${mobileStep >= 2 ? 'active' : ''}`}>2</div>
          <div className={`step-line ${mobileStep >= 3 ? 'active' : ''}`}></div>
          <div className={`step-dot ${mobileStep >= 3 ? 'active' : ''}`}>3</div>
        </div>

        {mobileStep === 1 && (
          <div className="wizard-step">
            <h3>Choose Package Type</h3>
            <div className="package-options-mobile">
              {(Object.keys(packageInfo) as PackageType[]).map(pkg => (
                <button
                  key={pkg}
                  className={`package-btn-mobile ${selectedPackage === pkg ? 'active' : ''}`}
                  onClick={() => setSelectedPackage(pkg)}
                >
                  <span className="pkg-name">{packageInfo[pkg].name}</span>
                  <span className="pkg-desc">{packageInfo[pkg].description}</span>
                </button>
              ))}
            </div>
            <button className="wizard-next-btn" onClick={() => setMobileStep(2)}>
              Next: Select Features
            </button>
          </div>
        )}

        {mobileStep === 2 && (
          <div className="wizard-step">
            <button className="wizard-back" onClick={() => setMobileStep(1)}>
              <ChevronLeft size={20} /> Back
            </button>
            <h3>Select Features</h3>
            <div className="features-grid-mobile">
              {features.map(feature => (
                <label key={feature.id} className={`feature-item-mobile ${selectedFeatures.includes(feature.id) ? 'checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={selectedFeatures.includes(feature.id)}
                    onChange={() => toggleFeature(feature.id)}
                  />
                  <span className="feature-name">{feature.name}</span>
                  <span className="feature-price">
                    {feature.id === 'custom' ? 'TBD' : `+₱${feature.price[selectedPackage].toLocaleString()}`}
                  </span>
                </label>
              ))}
            </div>
            {selectedFeatures.includes('custom') && (
              <textarea
                className="custom-textarea"
                placeholder="Describe your custom feature..."
                value={customDescription}
                onChange={(e) => setCustomDescription(e.target.value)}
                rows={2}
              />
            )}
            <button 
              className="wizard-next-btn" 
              onClick={() => setMobileStep(3)}
              disabled={selectedFeatures.length === 0}
            >
              Next: View Summary
            </button>
          </div>
        )}

        {mobileStep === 3 && (
          <div className="wizard-step">
            <button className="wizard-back" onClick={() => setMobileStep(2)}>
              <ChevronLeft size={20} /> Back
            </button>
            <ElectricBorder color="#6366f1" thickness={2} speed={1} chaos={0.8} className="summary-border-mobile">
              <div className="price-summary">
                <div className="summary-details">
                  <h3>Your Package</h3>
                  <p className="pkg-type">{info.name} Package</p>
                  <p className="pkg-info">{info.delivery} delivery • {info.revisions} revisions</p>
                  <div className="selected-list">
                    {selectedFeatures.map(fId => {
                      const f = features.find(feat => feat.id === fId);
                      return f ? <span key={fId} className="selected-tag">{f.name}</span> : null;
                    })}
                  </div>
                </div>
                <div className="summary-total">
                  <span className="total-label">Total</span>
                  <span className="total-amount">₱{total.toLocaleString()}</span>
                </div>
                <button onClick={handleGetStarted} className="get-started-btn">
                  Get Started
                </button>
              </div>
            </ElectricBorder>
          </div>
        )}
      </div>

      {/* Desktop Layout */}
      <div className="pricing-calculator desktop-only">
        <div className="package-selector">
          <h3>1. Choose Package Type</h3>
          <div className="package-options">
            {(Object.keys(packageInfo) as PackageType[]).map(pkg => (
              <button
                key={pkg}
                className={`package-btn ${selectedPackage === pkg ? 'active' : ''}`}
                onClick={() => setSelectedPackage(pkg)}
              >
                <span className="pkg-name">{packageInfo[pkg].name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="features-selector">
          <h3>2. Select Features</h3>
          <div className="features-grid">
            {features.map(feature => (
              <label key={feature.id} className={`feature-item ${selectedFeatures.includes(feature.id) ? 'checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={selectedFeatures.includes(feature.id)}
                  onChange={() => toggleFeature(feature.id)}
                />
                <span className="feature-name">{feature.name}</span>
                <span className="feature-price">
                  {feature.id === 'custom' ? 'TBD' : `+₱${feature.price[selectedPackage].toLocaleString()}`}
                </span>
              </label>
            ))}
          </div>
          {selectedFeatures.includes('custom') && (
            <div className="custom-input">
              <textarea
                placeholder="Describe your custom feature requirements..."
                value={customDescription}
                onChange={(e) => setCustomDescription(e.target.value)}
                rows={3}
              />
            </div>
          )}
        </div>

        <ElectricBorder color="#6366f1" thickness={2} speed={1} chaos={0.8} className="summary-border">
          <div className="price-summary">
            <div className="summary-details">
              <h3>Your Package</h3>
              <p className="pkg-type">{info.name} Package</p>
              <p className="pkg-info">{info.delivery} delivery • {info.revisions} revisions</p>
              <div className="selected-list">
                {selectedFeatures.map(fId => {
                  const f = features.find(feat => feat.id === fId);
                  return f ? <span key={fId} className="selected-tag">{f.name}</span> : null;
                })}
              </div>
            </div>
            <div className="summary-total">
              <span className="total-label">Total</span>
              <span className="total-amount">₱{total.toLocaleString()}</span>
            </div>
            <button onClick={handleGetStarted} className="get-started-btn">
              Get Started
            </button>
          </div>
        </ElectricBorder>
      </div>

      <div className="pricing-faq">
        <h2>Frequently Asked Questions</h2>
        <div className="faq-grid">
          <div className="faq-item">
            <h4>How does the process work?</h4>
            <p>Select your features, describe your project, sign a contract, and make payment. Development starts immediately.</p>
          </div>
          <div className="faq-item">
            <h4>What payment methods do you accept?</h4>
            <p>We accept GCash, bank transfers, and other local payment methods.</p>
          </div>
          <div className="faq-item">
            <h4>Can I request changes after delivery?</h4>
            <p>Yes! Each package includes revision rounds. Additional revisions can be purchased.</p>
          </div>
          <div className="faq-item">
            <h4>Do I own the source code?</h4>
            <p>Yes, upon final payment you receive full ownership of all source code.</p>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            <h2>Select Tech Stack</h2>
            {!appType && (
              <>
                <p>What type of application are you building?</p>
                <div className="app-type-options">
                  <button className="app-type-btn" onClick={() => { setAppType('web'); setSelectedStack(selectedFeatures.includes('frontend') && !selectedFeatures.includes('backend') ? 'react' : selectedFeatures.includes('backend') && !selectedFeatures.includes('frontend') ? 'laravel' : 'laravel-blade'); }}>
                    <svg className="app-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                    </svg>
                    <span>Web App</span>
                  </button>
                  <button className="app-type-btn" onClick={() => { setAppType('desktop'); setSelectedStack(''); }}>
                    <svg className="app-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
                    </svg>
                    <span>Desktop App</span>
                  </button>
                  <button className="app-type-btn" onClick={() => { setAppType('mobile'); setSelectedStack(''); }}>
                    <svg className="app-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>
                    </svg>
                    <span>Mobile App</span>
                  </button>
                </div>
              </>
            )}
            {appType && (
              <>
                <button className="back-btn" onClick={() => { setAppType(null); setSelectedStack(''); }}>← Back</button>
                <p>Choose your preferred tech stack:</p>
                <div className="stack-options">
                  {getStackOptions().map(stack => (
                    <label key={stack.id} className={`stack-item ${selectedStack === stack.id ? 'selected' : ''}`}>
                      <input type="radio" name="stack" checked={selectedStack === stack.id} onChange={() => setSelectedStack(stack.id)} />
                      <span>{stack.name}</span>
                      {stack.default && <span className="default-badge">Recommended</span>}
                    </label>
                  ))}
                </div>
                <button className="proceed-btn" onClick={handleProceed} disabled={!selectedStack}>Continue to Order</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
