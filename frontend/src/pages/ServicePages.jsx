import React from 'react';
import { HelpCircle, Star, MessageSquare, Send } from 'lucide-react';

const FAQ_DATA = [
  { 
    q: "How long do the fragrances last?", 
    a: "Our premium collections are highly concentrated, designed to last 8-12 hours on skin and up to 24 hours on clothing. Longevity varies based on the specific essence profile, with base notes like musk and oud lasting the longest." 
  },
  { 
    q: "What is the difference between EDT and EDP?", 
    a: "Eau de Parfum (EDP) has a higher concentration of fragrance oil (15-20%) compared to Eau de Toilette (EDT) (5-15%). Scent & Soul primarily offers EDP-inspired concentrations to ensure maximum depth and longevity for our customers." 
  },
  { 
    q: "How should I store my fragrances?", 
    a: "To preserve the soul of your scent, store bottles in a cool, dark place away from direct sunlight and humidity. Extreme temperature changes can break down the fragrance oils and alter the scent profile over time." 
  },
  { 
    q: "Where should I apply perfume for the best effect?", 
    a: "Apply to your pulse points—wrists, neck, and behind the ears—where your body heat naturally diffuses the fragrance. Avoid rubbing your wrists together, as this can 'crush' the delicate top notes of the essence." 
  },
  { 
    q: "Are your products cruelty-free?", 
    a: "Absolutely. Scent & Soul adheres to strict ethical standards. All our luxury fragrances and toiletries are 100% cruelty-free and never tested on animals during any stage of development." 
  },
  { 
    q: "Can I request a personalized scent?", 
    a: "Yes! Use our 'Request a Fragrance' form below. Our master blenders can curate personalized luxury collections for weddings, corporate events, or private gifts, ensuring a unique olfactory signature for your event." 
  },
];

const ServicePages = ({ type }) => {
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (type === 'FAQ') {
    return (
      <div className="faq-page db-fade" style={{ padding: '4rem 2rem', maxWidth: '800px', margin: '0 auto' }}>
        <header style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <HelpCircle size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
          <h1 style={{ fontSize: '3rem', fontWeight: 800, letterSpacing: '2px' }}>FRAGRANCE FAQ</h1>
          <p className="text-muted">Everything you need to know about our luxury essence collection.</p>
        </header>

        <div className="glass-card" style={{ padding: '2rem' }}>
          {FAQ_DATA.map((item, i) => (
            <details key={i} style={{ padding: '1.5rem', borderBottom: i !== FAQ_DATA.length - 1 ? '1px solid var(--border)' : 'none', cursor: 'pointer' }}>
              <summary style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--text)', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', outline: 'none' }}>
                {item.q}
                <Star size={18} color="var(--primary)" />
              </summary>
              <div className="db-fade" style={{ marginTop: '1.5rem', padding: '1.2rem', borderLeft: '4px solid var(--primary)', background: 'var(--bg)', borderRadius: '0 8px 8px 0', color: 'var(--text)' }}>
                <p style={{ margin: 0, lineHeight: '1.8', fontSize: '1.1rem' }}>{item.a}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="request-page db-fade" style={{ padding: '4rem 2rem', maxWidth: '900px', margin: '0 auto' }}>
      <header style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <MessageSquare size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
        <h1 style={{ fontSize: '3rem', fontWeight: 800, letterSpacing: '2px' }}>REQUEST A FRAGRANCE</h1>
        <p className="text-muted">Looking for a specific luxury scent or a custom creation? Let us know.</p>
      </header>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
        <div className="request-form">
          {submitted ? (
            <div className="glass-card" style={{ padding: '4rem 3rem', textAlign: 'center' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#dcfce7', color: '#166534', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' }}>✓</div>
              <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>Request Received</h2>
              <p className="text-muted">Our scent specialists have received your request. We will contact you at your account email soon.</p>
              <button className="premium-btn" style={{ marginTop: '2rem' }} onClick={() => setSubmitted(false)}>SEND ANOTHER</button>
            </div>
          ) : (
            <form className="glass-card" onSubmit={handleSubmit} style={{ padding: '3rem', display: 'grid', gap: '1.5rem', border: '1px solid var(--primary)' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--text)' }}>Scent Details</h2>
              <input 
                type="text" 
                placeholder="Desired Brand or Scent Name" 
                required 
                style={{ width: '100%', padding: '1rem', background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '8px' }} 
              />
              <select style={{ width: '100%', padding: '1rem', borderRadius: '8px', background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)' }}>
                <option value="">Preferred Category</option>
                <option value="woody">Woody</option>
                <option value="floral">Floral</option>
                <option value="oriental">Oriental</option>
                <option value="citrus">Citrus</option>
              </select>
              <textarea 
                placeholder="Describe the soul of the scent you're looking for..." 
                rows={4} 
                required 
                style={{ width: '100%', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', fontSize: '1rem' }} 
              />
              <button className="premium-btn" style={{ width: '100%', padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
                SUBMIT REQUEST <Send size={18} />
              </button>
            </form>
          )}
        </div>

        <div className="request-info">
          <div className="glass-card" style={{ padding: '3rem' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Why request with us?</h2>
            <p style={{ lineHeight: '1.8', color: 'var(--text-muted)' }}>
              Our expert blenders have access to the world's most exclusive fragrance oils and essences. Whether it's a discontinued favorite or a custom vision, we specialize in bringing rare scents to life.
            </p>
            <ul style={{ marginTop: '2rem', display: 'grid', gap: '1.5rem', listStyle: 'none', padding: 0 }}>
              <li style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ padding: '0.5rem', background: '#dcfce7', borderRadius: '50%', color: '#166534' }}>✓</div> 
                <span>Authentic luxury ingredients</span>
              </li>
              <li style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ padding: '0.5rem', background: '#dcfce7', borderRadius: '50%', color: '#166534' }}>✓</div> 
                <span>Personalized consultations</span>
              </li>
              <li style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ padding: '0.5rem', background: '#dcfce7', borderRadius: '50%', color: '#166534' }}>✓</div> 
                <span>Exclusive artisan craftsmanship</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServicePages;
