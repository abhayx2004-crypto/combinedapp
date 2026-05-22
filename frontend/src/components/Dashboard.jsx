import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';

export default function Dashboard({ user, onBookNew, showNotification }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await api.get('/bookings');
      // Sort bookings by date and time (soonest first)
      const sorted = data.sort((a, b) => {
        const dateA = new Date(`${a.date} ${a.time.replace(/ (AM|PM)/, '')}`);
        const dateB = new Date(`${b.date} ${b.time.replace(/ (AM|PM)/, '')}`);
        return dateA - dateB;
      });
      setBookings(sorted);
    } catch (err) {
      setError('Failed to fetch your scheduled bookings.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId, serviceName) => {
    const confirmCancel = window.confirm(`Are you sure you want to cancel your appointment for "${serviceName}"?`);
    if (!confirmCancel) return;

    try {
      await api.delete(`/bookings/${bookingId}`);
      showNotification('success', 'Your appointment has been successfully cancelled.');
      // Refresh list
      fetchBookings();
    } catch (err) {
      showNotification('error', err.message || 'Failed to cancel the appointment.');
    }
  };

  return (
    <div className="container" style={{ paddingTop: '130px', paddingBottom: '100px' }}>
      <div className="text-center" style={{ marginBottom: '50px' }}>
        <p className="section-subtitle">Your Sanctum</p>
        <h2 className="section-title">Client Dashboard</h2>
      </div>

      <div className="dashboard-grid">
        
        {/* SIDEBAR: CLIENT PROFILE */}
        <aside className="dashboard-sidebar glass-panel">
          <div className="profile-card">
            <div className="profile-avatar">
              {user.name.split(' ').map(n => n[0]).join('')}
            </div>
            <h3 className="profile-name">{user.name}</h3>
            <p className="profile-email">{user.email}</p>
            
            <div className="profile-details">
              <div className="profile-detail-item">
                <span className="profile-detail-label">Phone</span>
                <span className="profile-detail-val">{user.phone}</span>
              </div>
              <div className="profile-detail-item">
                <span className="profile-detail-label">Status</span>
                <span className="profile-detail-val" style={{ color: 'var(--accent-gold)' }}>Royal Member</span>
              </div>
              <div className="profile-detail-item">
                <span className="profile-detail-label">Since</span>
                <span className="profile-detail-val">
                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '2026'}
                </span>
              </div>
            </div>

            <button 
              className="btn btn-primary" 
              style={{ width: '100%', marginTop: '30px' }}
              onClick={onBookNew}
            >
              Book New Experience
            </button>
          </div>
        </aside>

        {/* MAIN CONTENTS: APPOINTMENTS */}
        <main className="bookings-section">
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: '700', marginBottom: '10px' }}>
            Upcoming Reservations
          </h3>

          {loading ? (
            <div className="glass-panel text-center" style={{ padding: '60px 40px', color: 'var(--text-muted)' }}>
              Retrieving your appointment records...
            </div>
          ) : error ? (
            <div className="glass-panel text-center" style={{ padding: '60px 40px', color: 'var(--error)' }}>
              {error}
            </div>
          ) : bookings.length === 0 ? (
            <div className="glass-panel empty-bookings-state">
              <div className="empty-bookings-icon">⚜</div>
              <h4>No Active Bookings</h4>
              <p style={{ maxWidth: '400px', fontSize: '0.95rem' }}>
                You currently have no upcoming grooming appointments scheduled. Secure your craftsman today.
              </p>
              <button className="btn btn-secondary" style={{ marginTop: '10px' }} onClick={onBookNew}>
                Schedule Appointment Now
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {bookings.map((booking) => {
                const isUpcoming = new Date(`${booking.date} ${booking.time.replace(/ (AM|PM)/, '')}`) >= new Date();
                return (
                  <div key={booking.id} className="booking-card glass-panel" style={{ borderLeft: '4px solid var(--accent-gold)' }}>
                    <div className="booking-main">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <h4 className="booking-service-name">{booking.service?.name}</h4>
                        <span style={{
                          fontSize: '0.7rem',
                          padding: '3px 8px',
                          borderRadius: '100px',
                          backgroundColor: isUpcoming ? 'rgba(48, 209, 88, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                          color: isUpcoming ? 'var(--success)' : 'var(--text-muted)',
                          fontWeight: '600',
                          textTransform: 'uppercase'
                        }}>
                          {isUpcoming ? 'Confirmed' : 'Completed'}
                        </span>
                      </div>
                      <div className="booking-stylist">
                        Crafted by: <strong>{booking.barber?.name}</strong> • <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{booking.barber?.role}</span>
                      </div>
                      <div className="booking-date-time">
                        <span>🗓 {booking.date}</span>
                        <span>⏰ {booking.time}</span>
                        <span>⏱ {booking.service?.duration} mins</span>
                      </div>
                    </div>
                    
                    <div className="booking-right">
                      <span className="booking-price">${booking.service?.price}</span>
                      {isUpcoming && (
                        <button 
                          className="btn btn-danger"
                          style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                          onClick={() => handleCancelBooking(booking.id, booking.service?.name)}
                        >
                          Cancel Appointment
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

      </div>
    </div>
  );
}
