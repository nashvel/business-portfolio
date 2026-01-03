import { useState, useEffect } from 'react';
import { Github } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Waves from '../components/Waves';
import './Auth.css';

export default function Auth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { signInWithGitHub, user, accessDenied } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  const handleGitHubSignIn = async () => {
    setLoading(true);
    setError('');
    const result = await signInWithGitHub();
    if (result.error) {
      setError(result.error.message);
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Waves lineColor="rgba(99, 102, 241, 0.15)" backgroundColor="#ffffff" />
      <div className="auth-container">
        <div className="auth-header">
          <h1>Welcome</h1>
          <p>Sign in to continue</p>
        </div>

        {error && <p className="error-message">{error}</p>}
        {accessDenied && <p className="error-message">You're not allowed here dumbass</p>}

        <button 
          className="github-btn" 
          onClick={handleGitHubSignIn}
          disabled={loading}
        >
          <Github size={20} />
          {loading ? 'Signing in...' : 'Continue with GitHub'}
        </button>
      </div>
    </div>
  );
}
