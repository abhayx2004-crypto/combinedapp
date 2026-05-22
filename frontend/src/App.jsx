import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Services from './components/Services';
import AuthModal from './components/AuthModal';
import BookingWizard from './components/BookingWizard';
import Dashboard from './components/Dashboard';
import { api } from './utils/api';

function App() {
  const [user, setUser] = useState(null);
  const [services, setServices] = useState([]);
  const [barbers, setBarbers] = useState([]);
  
  // Navigation & UI States
  const [activeView, setActiveView] = useState('landing'); // 'landing', 'booking', 'dashboard'
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [preselectedServiceId, setPreselectedServiceId] = useState(null);
  
  // Notification Toast State
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('aurum_barber_user');
    const storedToken = localStorage.getItem('aurum_barber_token');
    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        localStorage.removeItem('aurum_barber_user');
        localStorage.removeItem('aurum_barber_token');
      }
    }
  }, []);

  // Fetch Services and Barbers on mount
  useEffect(() => {
    const loadAppData = async () => {
      try {
        const [servicesData, barbersData] = await Promise.all([
          api.get('/services'),
          api.get('/barbers')
        ]);
        setServices(servicesData);
        setBarbers(barbersData);
      } catch (err) {
        console.error('Failed to load application data:', err);
        showNotification('error', 'Could not load services/barbers from the server. Is it running?');
      }
    };
    loadAppData();
  }, []);

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 4500);
  };

  const handleAuthSuccess = (token, userRecord) => {
    localStorage.setItem('aurum_barber_token', token);
    localStorage.setItem('aurum_barber_user', JSON.stringify(userRecord));
    setUser(userRecord);
    setIsAuthOpen(false);
    showNotification('success', `Welcome back, ${userRecord.name}!`);
    
    // If they were trying to book a service, head to the booking view
    if (preselectedServiceId) {
      setActiveView('booking');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('aurum_barber_token');
    localStorage.removeItem('aurum_barber_user');
    setUser(null);
    setActiveView('landing');
    setPreselectedServiceId(null);
    showNotification('success', 'You have logged out successfully.');
  };

  const handleBookService = (serviceId) => {
    setPreselectedServiceId(serviceId);
    if (!user) {
      setIsAuthOpen(true);
    } else {
      setActiveView('booking');
    }
  };

  const handleBookNowCTA = () => {
    setPreselectedServiceId(null);
    if (!user) {
      setIsAuthOpen(true);
    } else {
      setActiveView('booking');
    }
  };

  const handleBookingSuccess = (newBooking) => {
    showNotification('success', `Reservation confirmed with ${newBooking.barber?.name}!`);
    setPreselectedServiceId(null);
    setActiveView('dashboard');
  };

  return (
    <>
      {/* Dynamic Header */}
      <Header 
        user={user} 
        onLogout={handleLogout} 
        onOpenAuth={() => { setPreselectedServiceId(null); setIsAuthOpen(true); }}
        activeView={activeView}
        onViewChange={(view) => {
          if (view === 'booking' && !user) {
            setIsAuthOpen(true);
          } else {
            setActiveView(view);
          }
        }}
      />

      {/* Main Views */}
      {activeView === 'landing' && (
        <>
          <Hero onBookNow={handleBookNowCTA} />
          <Services services={services} onBookService={handleBookService} />
          
          {/* About Section */}
          <section id="about" className="section" style={{ backgroundColor: 'var(--bg-card)' }}>
            <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '50px', alignItems: 'center' }}>
              <div>
                <p className="section-subtitle">The Aurelius Legacy</p>
                <h2 className="section-title" style={{ marginBottom: '24px' }}>Where Tradition Meets Modern Sophistication</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
                  Founded in Rome in 2014, Aurelius Grooming Co. was created to resurrect the luxury and heritage of old-world Italian barbering for the contemporary gentleman. We don't just cut hair; we sculpt confidence and provide an oasis of relaxation.
                </p>
                <p style={{ color: 'var(--text-muted)' }}>
                  Our stylists are certified craftsmen trained in advanced styling, facial architecting, and the classic straight-razor shave. We utilize bespoke, organic pomades and shaving ointments custom imported from Tuscany.
                </p>
              </div>
              <div className="glass-panel" style={{ padding: '40px', border: '1px solid var(--accent-gold)' }}>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontWeight: '700', marginBottom: '20px', color: 'var(--accent-gold)' }}>
                  ⚜ Hours of Operation
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
                    <span>Monday - Friday</span>
                    <strong style={{ color: 'var(--text-light)' }}>9:00 AM - 8:00 PM</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '8px' }}>
                    <span>Saturday</span>
                    <strong style={{ color: 'var(--text-light)' }}>10:00 AM - 6:00 PM</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px' }}>
                    <span>Sunday</span>
                    <strong style={{ color: 'var(--accent-gold)' }}>Closed (Guild Rest)</strong>
                  </div>
                </div>
                <div style={{ marginTop: '24px', fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center' }}>
                  Appointment reservations are highly recommended. Walks-ins subject to availability.
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {activeView === 'booking' && (
        <BookingWizard 
          services={services} 
          barbers={barbers}
          preselectedServiceId={preselectedServiceId}
          onBookingSuccess={handleBookingSuccess}
          onCancel={() => { setPreselectedServiceId(null); setActiveView('landing'); }}
        />
      )}

      {activeView === 'dashboard' && user && (
        <Dashboard 
          user={user} 
          onBookNew={() => { setPreselectedServiceId(null); setActiveView('booking'); }} 
          showNotification={showNotification}
        />
      )}

      {/* Global Footer */}
      <footer style={{ backgroundColor: '#070708', padding: '60px 0', borderTop: '1px solid rgba(255,255,255,0.02)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '40px' }}>
          <div>
            <div className="brand-logo" style={{ marginBottom: '16px' }}>
              <span className="brand-icon">⚜</span>
              <span className="gold-text">Aurelius</span> Grooming
            </div>
            <p style={{ color: 'var(--text-muted)', maxWidth: '300px', fontSize: '0.85rem' }}>
              Elevating the craft of grooming to an exceptional form of art.
            </p>
          </div>
          <div>
            <h4 style={{ fontFamily: 'var(--font-heading)', color: 'var(--accent-gold)', marginBottom: '16px', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Contact Details</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>📍 742 Aurelius Plaza, Suite 100, Rome</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>📞 reservations@aureliusgrooming.com</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>✉ +39 (06) 555-8294</p>
          </div>
          <div>
            <h4 style={{ fontFamily: 'var(--font-heading)', color: 'var(--accent-gold)', marginBottom: '16px', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
              <a href="#services" style={{ color: 'var(--text-muted)', textDecoration: 'none' }} onClick={() => setActiveView('landing')}>Services</a>
              <a href="#about" style={{ color: 'var(--text-muted)', textDecoration: 'none' }} onClick={() => setActiveView('landing')}>Our Story</a>
              {user && <a onClick={() => setActiveView('dashboard')} style={{ color: 'var(--text-muted)', textDecoration: 'none', cursor: 'pointer' }}>Dashboard</a>}
            </div>
          </div>
        </div>
        <div className="container" style={{ borderTop: '1px solid rgba(255,255,255,0.03)', marginTop: '40px', paddingTop: '20px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          &copy; {new Date().getFullYear()} Aurelius Grooming Co. All rights reserved. Made for the modern guild.
        </div>
      </footer>

      {/* Global Authentication Modal */}
      {isAuthOpen && (
        <AuthModal 
          onClose={() => { setIsAuthOpen(false); setPreselectedServiceId(null); }} 
          onAuthSuccess={handleAuthSuccess}
        />
      )}

      {/* Global Toast Notification */}
      {notification.show && (
        <div className={`notification-banner ${notification.type}`}>
          <span style={{ fontSize: '1.2rem' }}>
            {notification.type === 'success' ? '✓' : '⚠'}
          </span>
          {notification.message}
        </div>
      )}
    </>
  );
}

export default App;
