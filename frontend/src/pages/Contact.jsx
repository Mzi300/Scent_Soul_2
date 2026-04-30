import React from 'react';

const Contact = () => {
  return (
    <div className="contact-page db-fade" style={{ padding: '4rem 2rem', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', letterSpacing: '4px', textTransform: 'uppercase' }}>Contact Scent & Soul</h1>
      <div className="glass-card" style={{ padding: '3rem', marginTop: '2rem', textAlign: 'center' }}>
        <p><strong>Address:</strong> 104 Boswell Avenue Mondeor</p>
        <p><strong>Email:</strong> hello@scentsoul.co.za</p>
        <p><strong>Phone:</strong> <a href="tel:+27794469097" style={{ color: 'inherit', textDecoration: 'none' }}>+27 79 446 9097</a></p>
      </div>
    </div>
  );
};

export default Contact;
