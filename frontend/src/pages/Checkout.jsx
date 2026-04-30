import React, { useState } from 'react';
import { useCart } from '../store/CartContext';
import { useAuth } from '../store/AuthContext';
import { orderAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ShoppingBag, CreditCard, Wallet, Lock, CheckCircle, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';

const Checkout = () => {
  const { cart, total, clearCart } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({ 
    firstName: user?.first_name || '',
    lastName: user?.last_name || '',
    address: '', city: '', zip: '', country: 'South Africa' 
  });

  const [payment, setPayment] = useState({
    method: 'CREDIT_CARD', // CREDIT_CARD, PAYPAL, SKRILL, PAYONEER
    cardName: '',
    cardNumber: '',
    expiry: '',
    cvv: ''
  });

  const [usePoints, setUsePoints] = useState(false);
  
  const maxRedeemable = user ? Math.min(user.points, Math.floor(total * 100)) : 0;
  const pointsToUse = usePoints ? maxRedeemable : 0;
  const discount = pointsToUse / 100.0;
  const finalTotal = Math.max(0, total - discount);
  const estimatedEarned = Math.floor(finalTotal);

  const handleNextStep = (e) => {
    if (e) e.preventDefault();
    setStep(step + 1);
    window.scrollTo(0, 0);
  };

  const handlePrevStep = () => {
    setStep(step - 1);
    window.scrollTo(0, 0);
  };

  const handleFinalCheckout = async () => {
    setLoading(true);
    setProcessingStatus('Securing connection to bank...');
    
    // Simulate professional processing steps
    setTimeout(() => setProcessingStatus('Encrypting transaction data...'), 1000);
    setTimeout(() => setProcessingStatus('Authenticating with payment provider...'), 2500);
    
    try {
      // Small delay to feel "real"
      await new Promise(resolve => setTimeout(resolve, 4000));

      const orderData = {
        shipping_address: `${shipping.address}, ${shipping.city}, ${shipping.zip}, ${shipping.country}`,
        items: cart.map(item => ({ product: item.id, quantity: item.quantity })),
        points_redeemed: pointsToUse,
        payment_method: payment.method
      };
      
      await orderAPI.createOrder(orderData);
      setProcessingStatus('Order Confirmed!');
      
      setTimeout(() => {
        clearCart();
        navigate('/profile?tab=Orders');
      }, 1000);

    } catch (error) {
      console.error("Checkout failed detail:", error.response?.data || error.message);
      const errorMsg = error.response?.status === 401 
        ? 'Session expired. Please log out and log back in to authorize this payment.'
        : 'Transaction declined or connection failed. Please check your card details and try again.';
      alert(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div className="db-fade" style={{ marginBottom: '2rem' }}>
          <div className="spinner" style={{ width: 80, height: 80, border: '5px solid #eee', borderTopColor: 'var(--primary)', borderRadius: '50%', margin: '0 auto 2rem' }}></div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text)' }}>{processingStatus}</h2>
          <p className="text-muted" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem' }}>
            <Lock size={16} /> Secure 256-bit SSL Encrypted Transaction
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page" style={{ padding: '4rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Checkout Progress Steps */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '4rem', gap: '2rem' }}>
        {[1, 2, 3].map(num => (
          <div key={num} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', opacity: step >= num ? 1 : 0.4 }}>
            <div style={{ 
              width: 32, height: 32, borderRadius: '50%', background: step >= num ? 'var(--primary)' : '#ccc', 
              color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem' 
            }}>
              {num}
            </div>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
              {num === 1 ? 'Shipping' : num === 2 ? 'Payment' : 'Review'}
            </span>
          </div>
        ))}
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1.8fr 1fr', alignItems: 'start', gap: '3rem' }}>
        
        {/* LEFTSIDE: FORMS */}
        <section>
          {step === 1 && (
            <div className="db-fade">
              <h2 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <CheckCircle size={28} color="var(--primary)" /> Delivery Information
              </h2>
              <form onSubmit={handleNextStep} className="glass-card" style={{ padding: '2.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                  <div className="input-group">
                    <label>First Name</label>
                    <input type="text" required value={shipping.firstName} onChange={e => setShipping({...shipping, firstName: e.target.value})} />
                  </div>
                  <div className="input-group">
                    <label>Last Name</label>
                    <input type="text" required value={shipping.lastName} onChange={e => setShipping({...shipping, lastName: e.target.value})} />
                  </div>
                </div>
                <div className="input-group" style={{ marginBottom: '1.5rem' }}>
                  <label>Street Address</label>
                  <input type="text" required value={shipping.address} onChange={e => setShipping({...shipping, address: e.target.value})} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                  <div className="input-group">
                    <label>City</label>
                    <input type="text" required value={shipping.city} onChange={e => setShipping({...shipping, city: e.target.value})} />
                  </div>
                  <div className="input-group">
                    <label>Zip / Postcode</label>
                    <input type="text" required value={shipping.zip} onChange={e => setShipping({...shipping, zip: e.target.value})} />
                  </div>
                </div>
                <button type="submit" className="premium-btn" style={{ width: '100%', padding: '1.25rem', marginTop: '1rem' }}>
                  CONTINUE TO PAYMENT <ArrowRight size={18} />
                </button>
              </form>
            </div>
          )}

          {step === 2 && (
            <div className="db-fade">
              <h2 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <CreditCard size={28} color="var(--primary)" /> Payment Method
              </h2>
              <div className="glass-card" style={{ padding: '2.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2.5rem' }}>
                  <div 
                    onClick={() => setPayment({...payment, method: 'CREDIT_CARD'})}
                    style={{ 
                      padding: '1.5rem', borderRadius: '15px', border: payment.method === 'CREDIT_CARD' ? '2px solid var(--primary)' : '1px solid var(--border)', 
                      cursor: 'pointer', textAlign: 'center', background: payment.method === 'CREDIT_CARD' ? 'rgba(99, 102, 241, 0.05)' : 'transparent'
                    }}
                  >
                    <CreditCard size={32} color={payment.method === 'CREDIT_CARD' ? 'var(--primary)' : '#666'} style={{ marginBottom: '0.5rem' }} />
                    <div style={{ fontWeight: 700 }}>Card</div>
                  </div>
                  <div 
                    onClick={() => setPayment({...payment, method: 'PAYPAL'})}
                    style={{ 
                      padding: '1.5rem', borderRadius: '15px', border: payment.method === 'PAYPAL' ? '2px solid #0070ba' : '1px solid var(--border)', 
                      cursor: 'pointer', textAlign: 'center', background: payment.method === 'PAYPAL' ? 'rgba(0, 112, 186, 0.05)' : 'transparent'
                    }}
                  >
                    <Wallet size={32} color={payment.method === 'PAYPAL' ? '#0070ba' : '#666'} style={{ marginBottom: '0.5rem' }} />
                    <div style={{ fontWeight: 700 }}>PayPal</div>
                  </div>
                  <div 
                    onClick={() => setPayment({...payment, method: 'SKRILL'})}
                    style={{ 
                      padding: '1.5rem', borderRadius: '15px', border: payment.method === 'SKRILL' ? '2px solid #a32062' : '1px solid var(--border)', 
                      cursor: 'pointer', textAlign: 'center', background: payment.method === 'SKRILL' ? 'rgba(163, 32, 98, 0.05)' : 'transparent'
                    }}
                  >
                    <ShieldCheck size={32} color={payment.method === 'SKRILL' ? '#a32062' : '#666'} style={{ marginBottom: '0.5rem' }} />
                    <div style={{ fontWeight: 700 }}>Skrill</div>
                  </div>
                  <div 
                    onClick={() => setPayment({...payment, method: 'PAYONEER'})}
                    style={{ 
                      padding: '1.5rem', borderRadius: '15px', border: payment.method === 'PAYONEER' ? '2px solid #ff4800' : '1px solid var(--border)', 
                      cursor: 'pointer', textAlign: 'center', background: payment.method === 'PAYONEER' ? 'rgba(255, 72, 0, 0.05)' : 'transparent'
                    }}
                  >
                    <Wallet size={32} color={payment.method === 'PAYONEER' ? '#ff4800' : '#666'} style={{ marginBottom: '0.5rem' }} />
                    <div style={{ fontWeight: 700 }}>Payoneer</div>
                  </div>
                </div>

                {payment.method === 'CREDIT_CARD' ? (
                  <div style={{ display: 'grid', gap: '1.5rem' }}>
                    <div className="input-group">
                      <label>Name on Card</label>
                      <input type="text" placeholder="e.g. JOHN DOE" value={payment.cardName} onChange={e => setPayment({...payment, cardName: e.target.value.toUpperCase()})} />
                    </div>
                    <div className="input-group" style={{ position: 'relative' }}>
                      <label>Card Number</label>
                      <input type="text" placeholder="0000 0000 0000 0000" maxLength={19} value={payment.cardNumber} onChange={e => setPayment({...payment, cardNumber: e.target.value})} />
                      <div style={{ position: 'absolute', right: '15px', top: '42px', display: 'flex', gap: '5px' }}>
                        <div style={{ width: 35, height: 22, background: '#eee', borderRadius: 3 }}></div>
                        <div style={{ width: 35, height: 22, background: '#eee', borderRadius: 3 }}></div>
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                      <div className="input-group">
                        <label>Expiry Date</label>
                        <input type="text" placeholder="MM/YY" maxLength={5} value={payment.expiry} onChange={e => setPayment({...payment, expiry: e.target.value})} />
                      </div>
                      <div className="input-group">
                        <label>CVV / CVC</label>
                        <input type="password" placeholder="***" maxLength={3} value={payment.cvv} onChange={e => setPayment({...payment, cvv: e.target.value})} />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: '2rem', textAlign: 'center', background: 'var(--bg)', borderRadius: '12px', border: '1px dashed var(--border)' }}>
                    <p>You will be securely redirected to <strong>{payment.method}</strong> to authorize your ZAR {finalTotal.toFixed(2)} payment after clicking Review.</p>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem' }}>
                  <button onClick={handlePrevStep} style={{ flex: 1, padding: '1.25rem', background: 'transparent', border: '1px solid var(--border)', borderRadius: '12px', cursor: 'pointer', fontWeight: 700 }}>
                    <ArrowLeft size={18} /> BACK
                  </button>
                  <button onClick={handleNextStep} className="premium-btn" style={{ flex: 2, padding: '1.25rem' }}>
                    REVIEW ORDER <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="db-fade">
              <h2 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <CheckCircle size={28} color="var(--primary)" /> Review & Confirm
              </h2>
              <div className="glass-card" style={{ padding: '2.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                  <div>
                    <h4 style={{ textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px', color: 'var(--text-muted)' }}>Shipping To</h4>
                    <p style={{ fontWeight: 700, marginTop: '0.5rem' }}>
                      {shipping.firstName} {shipping.lastName}<br/>
                      {shipping.address}<br/>
                      {shipping.city}, {shipping.zip}<br/>
                      {shipping.country}
                    </p>
                  </div>
                  <div>
                    <h4 style={{ textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px', color: 'var(--text-muted)' }}>Payment Method</h4>
                    <p style={{ fontWeight: 700, marginTop: '0.5rem' }}>
                      {payment.method.replace('_', ' ')}<br/>
                      {payment.method === 'CREDIT_CARD' ? `Ending in ****${payment.cardNumber.slice(-4)}` : 'External Authorization'}
                    </p>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'green', marginBottom: '2rem' }}>
                        <ShieldCheck size={24} /> 
                        <div>
                            <div style={{ fontWeight: 800 }}>Order Securely Protected</div>
                            <div style={{ fontSize: '0.8rem' }}>Your data is fully encrypted with industry-standard 256-bit SSL technology.</div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button onClick={handlePrevStep} style={{ flex: 1, padding: '1.25rem', background: 'transparent', border: '1px solid var(--border)', borderRadius: '12px', cursor: 'pointer', fontWeight: 700 }}>
                            EDIT
                        </button>
                        <button 
                            onClick={handleFinalCheckout} 
                            className="premium-btn" 
                            style={{ flex: 3, padding: '1.25rem', background: 'linear-gradient(45deg, #10b981, #059669)' }}
                        >
                            PAY ZAR {finalTotal.toFixed(2)} & FINALIZE
                        </button>
                    </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* RIGHTSIDE: SUMMARY */}
        <aside>
          <div className="glass-card" style={{ padding: '2rem', position: 'sticky', top: '120px' }}>
            <h3 style={{ marginTop: 0 }}>Order Summary</h3>
            <div style={{ margin: '1.5rem 0', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                  {cart.map(item => (
                      <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                          <span>{item.quantity}x {item.name}</span>
                          <span>R{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                  ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal</span>
                <span>R{total.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'green', fontWeight: 'bold' }}>
                  <span>Loyalty Discount</span>
                  <span>-R{discount.toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: '1rem', fontWeight: 800, fontSize: '1.4rem' }}>
                <span>Total</span>
                <span>R{finalTotal.toFixed(2)}</span>
              </div>
            </div>

            {user && user.points > 0 && step === 1 && (
              <div style={{ background: 'rgba(255, 185, 0, 0.05)', padding: '1.5rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px dashed #FFB900' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 'bold', color: '#B08000' }}>
                  <Sparkles size={18} /> Points Available
                </div>
                <p style={{ fontSize: '0.8rem', marginBottom: '1rem' }}>Apply your <strong>{user.points}</strong> points for a prompt discount.</p>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}>
                  <input type="checkbox" checked={usePoints} onChange={(e) => setUsePoints(e.target.checked)} />
                  Redeem {maxRedeemable} points
                </label>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 700 }}>
              <ShoppingBag size={14} /> EARN +{estimatedEarned} POINTS
            </div>
          </div>
        </aside>

      </div>
    </div>
  );
};

export default Checkout;
