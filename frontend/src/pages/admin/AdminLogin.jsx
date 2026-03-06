import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { FaUserShield, FaLock, FaEnvelope, FaArrowRight, FaHeart } from 'react-icons/fa';
import './AdminLogin.css';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      if (email === 'admin@jehovahjireh.org' && password === 'admin123') {
        localStorage.setItem('adminToken', 'demo-token-' + Date.now());
        localStorage.setItem('adminEmail', email);
        window.location.href = '/admin/dashboard';
      } else {
        setError('Invalid credentials. Try: admin@jehovahjireh.org / admin123');
        setLoading(false);
      }
    }, 500);
  };

  if (localStorage.getItem('adminToken')) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return (
    <div className="admin-login-page">
      <div className="login-background">
        <div className="bg-shape shape-1"></div>
        <div className="bg-shape shape-2"></div>
        <div className="bg-shape shape-3"></div>
      </div>
      
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <img src="/logo.png" alt="Jehovah Jireh" className="login-logo-image" />
            <div className="login-logo-text">
              <span>Jehovah Jireh</span>
              <small>ADMIN PORTAL</small>
            </div>
            <h1>Dashboard Login</h1>
            <p>Jehovah Jireh Ministry</p>
            <span className="login-subtitle">Manage your ministry dashboard</span>
          </div>

          <form onSubmit={handleSubmit}>
            {error && (
              <div className="error-message">
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <label>
                <FaEnvelope className="input-icon" />
                Email Address
              </label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                placeholder="admin@jehovahjireh.org" 
                required 
              />
            </div>

            <div className="form-group">
              <label>
                <FaLock className="input-icon" />
                Password
              </label>
              <div className="password-input">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  placeholder="Enter password" 
                  required 
                />
                <button 
                  type="button" 
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? '👁' : '👁‍🗨'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-login" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-small"></span>
                  Logging in...
                </>
              ) : (
                <>
                  Login <FaArrowRight />
                </>
              )}
            </button>

            <div className="demo-credentials">
              <p><strong>Demo Credentials:</strong></p>
              <p>Email: admin@jehovahjireh.org</p>
              <p>Password: admin123</p>
            </div>
          </form>

          <div className="login-footer">
            <a href="/" className="back-link">
              ← Back to Website
            </a>
            <p className="copyright">
              © {new Date().getFullYear()} Jehovah Jireh Ministry
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
