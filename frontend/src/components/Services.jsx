import React from 'react';

export default function Services({ services, onBookService }) {
  return (
    <section id="services" className="section container">
      <div className="text-center" style={{ marginBottom: '60px' }}>
        <p className="section-subtitle">Exquisite Offerings</p>
        <h2 className="section-title">Our Signature Services</h2>
        <div style={{ maxWidth: '600px', margin: '0 auto', color: 'var(--text-muted)' }}>
          Choose from our selection of premium grooming treatments. Every booking includes a complimentary single-malt beverage, espresso, or sparkling water.
        </div>
      </div>

      {services.length === 0 ? (
        <div className="text-center" style={{ color: 'var(--text-muted)', padding: '40px' }}>
          Loading premium experiences...
        </div>
      ) : (
        <div className="services-grid">
          {services.map((service) => (
            <div key={service.id} className="service-card glass-panel">
              <div className="service-category">{service.category}</div>
              <h3 className="service-name">{service.name}</h3>
              <p className="service-description">{service.description}</p>
              
              <div className="service-footer">
                <div className="service-meta">
                  <span className="service-price">${service.price}</span>
                  <span className="service-duration">{service.duration} mins</span>
                </div>
                <button 
                  className="btn btn-primary" 
                  style={{ padding: '8px 20px', fontSize: '0.85rem' }}
                  onClick={() => onBookService(service.id)}
                >
                  Book Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
