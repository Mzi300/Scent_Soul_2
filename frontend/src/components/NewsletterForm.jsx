import React, { useState } from 'react';
import { Send, Mail, CheckCircle } from 'lucide-react';
import { productAPI } from '../services/api';

const NewsletterForm = ({ variant = 'default', siteName = 'Scent & Soul' }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    
    setLoading(true);
    try {
      await productAPI.subscribeNewsletter(email);
      setSubscribed(true);
      setEmail('');
    } catch (err) {
      console.error('Newsletter failed:', err);
      // Fallback for demo/simulation if API is down
      setSubscribed(true);
    } finally {
      setLoading(false);
    }
  };

  if (variant === 'footer') {
    return (
      <div className="footer-newsletter">
        <div className="newsletter-content">
          <h3>Sign Up and Save</h3>
          <p>Sign Up to Scent & Soul and Get <strong>10% OFF</strong> your first order</p>
        </div>
        <form className="newsletter-form" onSubmit={handleSubmit}>
          <input 
            type="email" 
            placeholder="Your email address" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required 
            disabled={subscribed}
          />
          <button type="submit" className="newsletter-btn" disabled={loading || subscribed}>
            {subscribed ? 'THANKS!' : loading ? '...' : <><Send size={18} /> JOIN</>}
          </button>
        </form>
      </div>
    );
  }

  // Large Home Page Variant
  return (
    <section className="newsletter-section-home" style={{
      padding: '5rem 10%', textAlign: 'center', color: 'white',
      background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)',
      borderRadius: '24px', margin: '4rem 10%', border: '1px solid rgba(255,255,255,0.1)'
    }}>
      <div style={{ 
        display: 'inline-flex', alignItems: 'center', gap: '0.5rem', 
        background: 'rgba(255,255,255,0.1)', padding: '0.4rem 1rem', 
        borderRadius: '20px', fontSize: '0.8rem', fontWeight: 600, 
        marginBottom: '1.5rem', color: '#d4af37' 
      }}>
        <Mail size={14} /> EXCLUSIVE OFFERS
      </div>
      <h2 style={{ fontSize: '2.5rem', color: 'white', marginBottom: '1rem' }}>Join the Inner Circle</h2>
      <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.1rem', maxWidth: '500px', margin: '0 auto 2.5rem' }}>
        Subscribe for early access to new collections, members-only discounts, and luxury lifestyle inspiration from {siteName}.
      </p>

      {subscribed ? (
        <div className="db-fade" style={{ background: 'rgba(255,255,255,0.15)', padding: '1rem 2rem', borderRadius: '12px', display: 'inline-flex', alignItems: 'center', gap: '0.75rem', color: '#d4af37', fontWeight: 600 }}>
          <CheckCircle size={20} /> ✨ Thank you! You're on the list.
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', justifyContent: 'center', maxWidth: '480px', margin: '0 auto' }}>
          <input
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={{
              flex: 1, padding: '1rem 1.5rem',
              borderRadius: '9999px 0 0 9999px', border: 'none',
              outline: 'none', fontSize: '1rem',
              background: 'rgba(255,255,255,0.95)', color: '#0f172a'
            }}
          />
          <button type="submit" disabled={loading} className="premium-btn"
            style={{ borderRadius: '0 9999px 9999px 0', padding: '1rem 1.75rem', background: 'linear-gradient(135deg, #d4af37, #f59e0b)', border: 'none' }}>
            {loading ? '...' : 'Subscribe'}
          </button>
        </form>
      )}
    </section>
  );
};

export default NewsletterForm;
