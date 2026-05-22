import React from 'react';

export default function Header({ user, onLogout, onOpenAuth, activeView, onViewChange }) {
  return (
    <header className="header-nav">
      <div className="container header-container">
        <div className="brand-logo" onClick={() => onViewChange('landing')}>
          <span className="brand-icon">⚜</span>
          <span className="gold-text">Aurelius</span> Grooming
        </div>
        
        <nav>
          <ul className="nav-links">
            <li>
              <a 
                className={activeView === 'landing' ? 'active' : ''} 
                onClick={() => onViewChange('landing')}
              >
                Home
              </a>
            </li>
            <li>
              <a 
                href="#services"
                onClick={(e) => {
                  e.preventDefault();
                  onViewChange('landing');
                  // Smooth scroll to services after view change
                  setTimeout(() => {
                    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
              >
                Services
              </a>
            </li>
            {user && (
              <li>
                <a 
                  className={activeView === 'dashboard' ? 'active' : ''} 
                  onClick={() => onViewChange('dashboard')}
                >
                  My Dashboard
                </a>
              </li>
            )}
            
            {user ? (
              <li style={{ display: 'flex', alignItems: 'center', gap: '15px', marginLeft: '16px' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  Welcome, <strong style={{ color: 'var(--accent-gold)' }}>{user.name}</strong>
                </span>
                <button className="btn btn-secondary" style={{ padding: '8px 18px', fontSize: '0.85rem' }} onClick={onLogout}>
                  Sign Out
                </button>
              </li>
            ) : (
              <li style={{ marginLeft: '16px' }}>
                <button className="btn btn-primary" style={{ padding: '8px 22px', fontSize: '0.85rem' }} onClick={onOpenAuth}>
                  Sign In
                </button>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
