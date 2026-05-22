import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';

export default function BookingWizard({ services, barbers, preselectedServiceId, onBookingSuccess, onCancel }) {
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedBarber, setSelectedBarber] = useState(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill service if provided
  useEffect(() => {
    if (preselectedServiceId && services.length > 0) {
      const service = services.find(s => s.id === preselectedServiceId);
      if (service) {
        setSelectedService(service);
        setStep(2); // Jump to barber selection
      }
    }
  }, [preselectedServiceId, services]);

  // Set default date to today
  useEffect(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    setBookingDate(`${yyyy}-${mm}-${dd}`);
  }, []);

  const timeSlots = [
    '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
  ];

  const handleNextStep = () => {
    if (step === 1 && !selectedService) {
      setError('Please select a grooming service.');
      return;
    }
    if (step === 2 && !selectedBarber) {
      setError('Please select a barber.');
      return;
    }
    if (step === 3 && (!bookingDate || !bookingTime)) {
      setError('Please select both a date and an available time slot.');
      return;
    }
    setError('');
    setStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setError('');
    // If we had a preselected service and we go back from step 2, let's reset to step 1
    setStep(prev => prev - 1);
  };

  const handleConfirmBooking = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/bookings', {
        serviceId: selectedService.id,
        barberId: selectedBarber.id,
        date: bookingDate,
        time: bookingTime
      });
      onBookingSuccess(res.booking);
    } catch (err) {
      setError(err.message || 'Appointment booking failed. Please try a different slot.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '120px', paddingBottom: '100px' }}>
      <div className="booking-wizard-container glass-panel">
        
        {/* Step Progress Bar */}
        <div className="wizard-steps">
          <div className={`wizard-step-node ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
            <div className="step-indicator">1</div>
            <span className="step-label">Service</span>
          </div>
          <div className={`wizard-step-node ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
            <div className="step-indicator">2</div>
            <span className="step-label">Barber</span>
          </div>
          <div className={`wizard-step-node ${step >= 3 ? 'active' : ''} ${step > 3 ? 'completed' : ''}`}>
            <div className="step-indicator">3</div>
            <span className="step-label">Schedule</span>
          </div>
          <div className={`wizard-step-node ${step >= 4 ? 'active' : ''}`}>
            <div className="step-indicator">4</div>
            <span className="step-label">Review</span>
          </div>
        </div>

        <h2 className="text-center" style={{ fontFamily: 'var(--font-heading)', fontWeight: '800', marginBottom: '24px' }}>
          {step === 1 && 'Select a Signature Experience'}
          {step === 2 && 'Choose Your Stylist'}
          {step === 3 && 'Pick a Date & Time'}
          {step === 4 && 'Confirm Your Reservation'}
        </h2>

        {error && (
          <div style={{
            backgroundColor: 'rgba(255, 69, 58, 0.1)',
            border: '1px solid var(--error)',
            color: 'var(--error)',
            padding: '12px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '24px',
            fontSize: '0.9rem',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        {/* STEP 1: SERVICE SELECTION */}
        {step === 1 && (
          <div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {services.map(s => (
                <div 
                  key={s.id} 
                  className={`glass-panel ${selectedService?.id === s.id ? 'selected' : ''}`}
                  style={{
                    padding: '20px 24px',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderLeft: selectedService?.id === s.id ? '4px solid var(--accent-gold)' : '1px solid var(--glass-border)',
                    backgroundColor: selectedService?.id === s.id ? 'rgba(207, 168, 83, 0.04)' : 'var(--glass-bg)',
                    borderRadius: 'var(--radius-md)',
                    transition: 'all 0.2s ease'
                  }}
                  onClick={() => setSelectedService(s)}
                >
                  <div style={{ flex: '1', paddingRight: '20px' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--accent-gold)', marginBottom: '4px' }}>{s.category}</div>
                    <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', fontWeight: '700', marginBottom: '4px' }}>{s.name}</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{s.description}</p>
                  </div>
                  <div style={{ textAlign: 'right', minWidth: '80px' }}>
                    <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-light)' }}>${s.price}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.duration} mins</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: BARBER SELECTION */}
        {step === 2 && (
          <div className="barber-grid">
            {barbers.map(b => (
              <div 
                key={b.id}
                className={`barber-card ${selectedBarber?.id === b.id ? 'selected' : ''}`}
                onClick={() => setSelectedBarber(b)}
              >
                <div className="barber-avatar">
                  {b.name.split(' ').map(n => n[0]).join('')}
                </div>
                <h4 className="barber-name">{b.name}</h4>
                <div className="barber-role">{b.role}</div>
                <div className="barber-specialty">{b.specialty}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>({b.experience} exp)</div>
              </div>
            ))}
          </div>
        )}

        {/* STEP 3: SCHEDULE SELECTION */}
        {step === 3 && (
          <div className="calendar-grid-wrapper">
            <div className="form-group">
              <label htmlFor="booking-date">Choose Appointment Date</label>
              <input 
                type="date" 
                id="booking-date"
                className="form-input"
                style={{ fontSize: '1.05rem' }}
                value={bookingDate}
                min={new Date().toISOString().split('T')[0]} // Block past dates
                onChange={(e) => setBookingDate(e.target.value)}
              />
            </div>

            <div className="time-slots-container">
              <label className="form-group" style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Available Times for {selectedBarber?.name}
              </label>
              <div className="time-slots-grid">
                {timeSlots.map(time => (
                  <div 
                    key={time}
                    className={`time-slot ${bookingTime === time ? 'selected' : ''}`}
                    onClick={() => setBookingTime(time)}
                  >
                    {time}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: REVIEW & CONFIRMATION */}
        {step === 4 && (
          <div className="confirmation-card glass-panel" style={{ border: '1px dashed var(--accent-gold)' }}>
            <div className="confirm-item">
              <span className="confirm-label">Grooming Experience</span>
              <span className="confirm-value" style={{ color: 'var(--accent-gold)' }}>{selectedService?.name}</span>
            </div>
            <div className="confirm-item">
              <span className="confirm-label">Duration</span>
              <span className="confirm-value">{selectedService?.duration} minutes</span>
            </div>
            <div className="confirm-item">
              <span className="confirm-label">Stylist & Craftsman</span>
              <span className="confirm-value">{selectedBarber?.name} ({selectedBarber?.role})</span>
            </div>
            <div className="confirm-item">
              <span className="confirm-label">Appointment Date</span>
              <span className="confirm-value">{bookingDate}</span>
            </div>
            <div className="confirm-item">
              <span className="confirm-label">Scheduled Time</span>
              <span className="confirm-value">{bookingTime}</span>
            </div>
            <div className="confirm-item" style={{ borderBottom: 'none', paddingTop: '10px' }}>
              <span className="confirm-label" style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-light)' }}>Total Price</span>
              <span className="confirm-value" style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--accent-gold)' }}>
                ${selectedService?.price}
              </span>
            </div>
          </div>
        )}

        {/* WIZARD FOOTER NAVIGATION */}
        <div className="wizard-footer">
          {step === 1 ? (
            <button className="btn btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          ) : (
            <button className="btn btn-secondary" onClick={handlePrevStep} disabled={loading}>
              &larr; Back
            </button>
          )}

          {step < 4 ? (
            <button className="btn btn-primary" onClick={handleNextStep}>
              Next Step &rarr;
            </button>
          ) : (
            <button 
              className="btn btn-primary" 
              onClick={handleConfirmBooking} 
              disabled={loading}
              style={{ paddingLeft: '40px', paddingRight: '40px' }}
            >
              {loading ? 'Securing Slot...' : 'Confirm Reservation ⚜'}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
