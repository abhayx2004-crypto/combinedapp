import React from 'react';

export default function Hero({ onBookNow }) {
  return (
    <section className="hero-wrapper">
      <div className="container">
        <div className="hero-content">
          <div className="hero-badge">
            <span style={{ marginRight: '4px' }}>✦</span> Est. 2014 | Milan & Rome
          </div>
          
          <h1 className="hero-title">
            Crafting the <br />
            <span className="gold-text">Modern Gentleman</span>
          </h1>
          
          <p className="hero-description">
            Experience the ultimate standard of luxury grooming. We combine timeless Italian barbering traditions with modern techniques to sculpt the perfect look.
          </p>
          
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={onBookNow}>
              Book Experience ⚜
            </button>
            <a 
              href="#services" 
              className="btn btn-secondary"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Explore Services
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
