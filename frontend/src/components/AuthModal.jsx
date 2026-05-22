import React, { useState } from 'react';
import { api } from '../utils/api';

export default function AuthModal({ onClose, onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        if (!email || !password) throw new Error('Please fill in all fields.');
        const res = await api.post('/auth/signin', { email, password });
        console.log(res)
        onAuthSuccess(res.token, res.user);
      } else {
        if (!name || !email || !password || !phone) throw new Error('Please fill in all fields.');
        const res = await api.post('/auth/signup', { name, email, password, phone });
        onAuthSuccess(res.token, res.user);
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>&times;</button>

        <h2 className="modal-title">
          {isLogin ? 'Welcome Back' : 'Join Aurelius'}
        </h2>
        <p className="modal-subtitle">
          {isLogin ? 'Sign in to access your dashboard and bookings' : 'Create an account to book your luxury treatment'}
        </p>

        {error && (
          <div style={{
            backgroundColor: 'rgba(255, 69, 58, 0.1)',
            border: '1px solid var(--error)',
            color: 'var(--error)',
            padding: '12px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '20px',
            fontSize: '0.9rem',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <div className="form-group">
                <label htmlFor="auth-name">Full Name</label>
                <input
                  type="text"
                  id="auth-name"
                  className="form-input"
                  placeholder="e.g. Marcus Aurelius"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="auth-phone">Phone Number</label>
                <input
                  type="tel"
                  id="auth-phone"
                  className="form-input"
                  placeholder="e.g. +1 (555) 019-2834"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">Email Address</label>
            <input
              type="email"
              id="auth-email"
              className="form-input"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">Password</label>
            <input
              type="password"
              id="auth-password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '12px', padding: '14px' }}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : isLogin ? 'Sign In ⚜' : 'Create Account ⚜'}
          </button>
        </form>

        <div className="modal-footer">
          {isLogin ? (
            <>
              New to Aurelius?{' '}
              <span className="modal-toggle-link" onClick={() => { setIsLogin(false); setError(''); }}>
                Create an account
              </span>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <span className="modal-toggle-link" onClick={() => { setIsLogin(true); setError(''); }}>
                Sign In
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
