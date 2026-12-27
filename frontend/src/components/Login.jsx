import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import { useAuth, getDashboardPath } from '../contexts/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'User', email: 'neha@example.com', password: 'password123', role: 'user' },
  { label: 'Professional', email: 'priya@example.com', password: 'password123', role: 'professional' },
  { label: 'Admin', email: 'admin@proconnect.com', password: 'admin123', role: 'admin' },
  { label: 'Support', email: 'support@proconnect.com', password: 'support123', role: 'customer-support' },
];

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const loggedInUser = await login(email.trim(), password, role);
      navigate(getDashboardPath(loggedInUser.role));
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (acct) => {
    setRole(acct.role);
    setEmail(acct.email);
    setPassword(acct.password);
    setError('');
  };

  return (
    <>
      <Navbar />
      <div className="pc-auth-page">
        <div className="pc-auth-card">
          <div className="pc-auth-header">
            <h1>Welcome back</h1>
            <p>Sign in to access your ProConnect dashboard</p>
          </div>

          <form className="pc-form-stack" onSubmit={handleSubmit}>
            <div className="pc-field">
              <label className="pc-label" htmlFor="login-role">Account Role</label>
              <select
                id="login-role"
                className="pc-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="user">User</option>
                <option value="professional">Professional</option>
                <option value="admin">Admin</option>
                <option value="customer-support">Customer Support</option>
              </select>
            </div>

            <div className="pc-field">
              <label className="pc-label" htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                className="pc-input"
                type="email"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="pc-field">
              <label className="pc-label" htmlFor="login-password">Password</label>
              <input
                id="login-password"
                className="pc-input"
                type="password"
                placeholder="Enter your password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && <div className="pc-alert pc-alert-error">{error}</div>}

            <button type="submit" className="pc-btn pc-btn-primary pc-btn-full" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: '22px', paddingTop: '18px', borderTop: '1px solid var(--pc-border)' }}>
            <p style={{ margin: '0 0 10px', fontSize: '0.78rem', fontWeight: 600, color: 'var(--pc-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', textAlign: 'center' }}>
              Quick-fill demo account
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}>
              {DEMO_ACCOUNTS.map((acct) => (
                <button
                  key={acct.role}
                  type="button"
                  onClick={() => fillDemo(acct)}
                  className="pc-btn pc-btn-secondary pc-btn-sm"
                >
                  {acct.label}
                </button>
              ))}
            </div>
          </div>

          <p className="pc-auth-footer">
            New to ProConnect? <Link to="/signup">Create an account</Link>
          </p>
        </div>
      </div>
    </>
  );
};

export default Login;
