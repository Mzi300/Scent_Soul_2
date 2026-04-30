import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../store/CartContext';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';

const getCartImageUrl = (item) => {
  const feat = item.images?.find(img => img.is_feature) || item.images?.[0];
  if (feat?.image_url) return feat.image_url;
  if (feat?.image) {
    if (feat.image.startsWith('http')) return feat.image;
    return `https://scent.livenetstudios.co.za/storage/${feat.image}`;
  }
  return 'https://images.unsplash.com/photo-1594035910387-fea47794261f?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80';
};

const Cart = () => {
  const { cart, removeFromCart, addToCart, total } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="db-fade" style={{ padding: '5rem', textAlign: 'center' }}>
        <ShoppingBag size={64} style={{ color: 'var(--text-muted)', opacity: 0.3, marginBottom: '1.5rem' }} />
        <h2>Your cart is empty.</h2>
        <p className="text-muted" style={{ marginBottom: '2rem' }}>Discover our premium collection and add some essence to your life.</p>
        <button className="premium-btn" onClick={() => navigate('/products')} style={{ margin: '0 auto' }}>
          START SHOPPING
        </button>
      </div>
    );
  }

  return (
    <div className="cart-page db-fade" style={{ padding: '4rem' }}>
      <h1 style={{ marginBottom: '3rem', textTransform: 'uppercase' }}>Your Cart</h1>

      <div className="grid" style={{ gridTemplateColumns: '2fr 1fr', alignItems: 'start' }}>
        <div className="cart-items">
          {cart.map(item => (
            <div key={item.id} className="glass-card" style={{ display: 'flex', gap: '2rem', padding: '1.5rem', marginBottom: '1.5rem' }}>
              <img
                src={getCartImageUrl(item)}
                alt={item.name}
                style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '8px' }}
              />
              <div style={{ flex: 1 }}>
                <h3>{item.name}</h3>
                <p className="text-muted">R{item.price}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '1rem' }}>
                  <button onClick={() => addToCart(item, -1)} style={{ background: 'none', border: '1px solid var(--border)', cursor: 'pointer', borderRadius: '6px', padding: '4px 8px', color: 'var(--text)' }}><Minus size={16} /></button>
                  <span style={{ fontWeight: 700 }}>{item.quantity}</span>
                  <button onClick={() => addToCart(item, 1)} style={{ background: 'none', border: '1px solid var(--border)', cursor: 'pointer', borderRadius: '6px', padding: '4px 8px', color: 'var(--text)' }}><Plus size={16} /></button>
                </div>
              </div>
              <button onClick={() => removeFromCart(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', alignSelf: 'center' }}>
                <Trash2 size={20} />
              </button>
            </div>
          ))}
        </div>

        <div className="cart-summary glass-card" style={{ padding: '2rem' }}>
          <h2>Order Summary</h2>
          <div style={{ margin: '2rem 0', display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem' }}>
            <span>Total:</span>
            <span style={{ fontWeight: 'bold' }}>R{total.toFixed(2)}</span>
          </div>
          <button className="premium-btn" style={{ width: '100%', justifyContent: 'center' }} onClick={() => navigate('/checkout')}>
            PROCEED TO CHECKOUT
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
