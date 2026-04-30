import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { useWishlist } from '../store/WishlistContext';
import { authAPI, productAPI, orderAPI } from '../services/api';
import { User, Package, Heart, LogOut, History, TrendingUp, TrendingDown, Settings, Palette, KeyRound, Image as ImageIcon, Upload, Clock, MapPin, ExternalLink, Mail } from 'lucide-react';

const Profile = () => {
  const { user, logout, refreshProfile } = useAuth();
  const [history, setHistory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [activePanel, setActivePanel] = useState(searchParams.get('tab') || 'Overview');
  const { wishlist, toggleWishlist } = useWishlist();
  const [profileForm, setProfileForm] = useState({ username: '', email: '' });
  const [profileSaving, setProfileSaving] = useState(false);

  const [pwForm, setPwForm] = useState({ old_password: '', new_password1: '', new_password2: '' });
  const [pwSaving, setPwSaving] = useState(false);

  const isAdmin = useMemo(() => {
    if (!user) return false;
    const role = String(user.role || '').toUpperCase();
    return Boolean(user.is_staff || role === 'ADMIN' || role === 'STAFF');
  }, [user]);

  const [siteSettings, setSiteSettings] = useState(null);
  const [bgFile, setBgFile] = useState(null);
  const [bgSaving, setBgSaving] = useState(false);
  const [contactForm, setContactForm] = useState({
    contact_address: '',
    contact_phone_cell: '',
    contact_phone_tel: '',
    contact_email: '',
  });
  const [contactSaving, setContactSaving] = useState(false);

  useEffect(() => {
    const fetchHistoryAndOrders = async () => {
      try {
        const [loyaltyRes, orderRes] = await Promise.all([
          authAPI.getLoyaltyHistory(),
          orderAPI.getOrders()
        ]);
        setHistory(loyaltyRes.data);
        setOrders(orderRes.data.results || orderRes.data);
      } catch (error) {
        console.error("Failed to fetch user data:", error);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchHistoryAndOrders();
  }, [user]);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab) setActivePanel(tab);
  }, [searchParams]);

  useEffect(() => {
    if (!user) return;
    setProfileForm({ username: user.username || '', email: user.email || '' });
  }, [user]);

  useEffect(() => {
    if (!isAdmin) return;
    productAPI.getSiteSettings().then((res) => {
      setSiteSettings(res.data);
      setContactForm({
        contact_address: res.data?.contact_address || '',
        contact_phone_cell: res.data?.contact_phone_cell || '',
        contact_phone_tel: res.data?.contact_phone_tel || '',
        contact_email: res.data?.contact_email || '',
      });
    }).catch(() => {});
  }, [isAdmin]);

  const setGlobalTheme = async (newTheme) => {
    try {
      const fd = new FormData();
      fd.append('theme', newTheme);
      const res = await productAPI.updateSiteSettings(fd);
      setSiteSettings(res.data);
      document.documentElement.setAttribute('data-theme', res.data?.theme || newTheme);
      localStorage.setItem('theme', res.data?.theme || newTheme);
      alert('Theme updated for the whole site.');
    } catch (error) {
      alert('Failed to update theme.');
      console.error(error);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      await authAPI.updateProfile(profileForm);
      await refreshProfile();
      alert('Profile updated.');
    } catch (error) {
      alert('Failed to update profile.');
      console.error(error);
    } finally {
      setProfileSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwSaving(true);
    try {
      await authAPI.changePassword(pwForm);
      setPwForm({ old_password: '', new_password1: '', new_password2: '' });
      alert('Password updated.');
    } catch (error) {
      alert('Failed to update password. Make sure old password is correct and new passwords match.');
      console.error(error);
    } finally {
      setPwSaving(false);
    }
  };

  const updateBackground = async () => {
    if (!bgFile) return;
    setBgSaving(true);
    try {
      const fd = new FormData();
      fd.append('hero_background', bgFile);
      const res = await productAPI.updateSiteSettings(fd);
      setSiteSettings(res.data);
      setBgFile(null);
      alert('Background updated.');
    } catch (error) {
      alert('Failed to update background.');
      console.error(error);
    } finally {
      setBgSaving(false);
    }
  };

  const saveContactDetails = async (e) => {
    e.preventDefault();
    setContactSaving(true);
    try {
      const fd = new FormData();
      fd.append('contact_address', contactForm.contact_address);
      fd.append('contact_phone_cell', contactForm.contact_phone_cell);
      fd.append('contact_phone_tel', contactForm.contact_phone_tel);
      fd.append('contact_email', contactForm.contact_email);
      const res = await productAPI.updateSiteSettings(fd);
      setSiteSettings(res.data);
      alert('Contact details updated (footer).');
    } catch (error) {
      alert('Failed to update contact details.');
      console.error(error);
    } finally {
      setContactSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) return <div style={{ padding: '5rem', textAlign: 'center' }}>Please login to view your profile.</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <header className="glass-card" style={{ padding: '3rem', display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '2rem' }}>
        <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
          <User size={48} />
        </div>
        <div>
          <h1 style={{ margin: 0 }}>{user.first_name || user.username}</h1>
          <p style={{ color: 'var(--text-muted)' }}>{user.email}</p>
          <div style={{ marginTop: '0.5rem', display: 'flex', gap: '1rem' }}>
            <span style={{ background: 'rgba(57, 114, 255, 0.1)', color: 'var(--primary)', padding: '0.2rem 0.8rem', borderRadius: '20px', fontSize: '0.8rem' }}>
              {user.role || 'Customer'}
            </span>
            <span style={{ background: 'rgba(255, 185, 0, 0.1)', color: '#FFB900', padding: '0.2rem 0.8rem', borderRadius: '20px', fontSize: '0.8rem' }}>
              {user.points || 0} POINTS
            </span>
          </div>
        </div>
      </header>

      <div className="profile-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '2rem' }}>
        <aside className="glass-card" style={{ padding: '2rem' }}>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            <li onClick={() => setActivePanel('Overview')} style={{ padding: '1rem 0', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', borderBottom: '1px solid #eee', fontWeight: activePanel === 'Overview' ? 800 : 600, color: activePanel === 'Overview' ? 'var(--primary)' : 'var(--text)' }}>
              <User size={20} /> Dashboard
            </li>
            <li onClick={() => setActivePanel('Orders')} style={{ padding: '1rem 0', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', borderBottom: '1px solid #eee', fontWeight: activePanel === 'Orders' ? 800 : 600, color: activePanel === 'Orders' ? 'var(--primary)' : 'var(--text)' }}>
              <Package size={20} /> Order History
            </li>
            <li onClick={() => setActivePanel('Wishlist')} style={{ padding: '1rem 0', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', borderBottom: '1px solid #eee', fontWeight: activePanel === 'Wishlist' ? 800 : 600, color: activePanel === 'Wishlist' ? 'var(--primary)' : 'var(--text)' }}>
              <Heart size={20} /> Wishlist
            </li>
            <li onClick={() => setActivePanel('Activity')} style={{ padding: '1rem 0', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', borderBottom: '1px solid #eee', fontWeight: activePanel === 'Activity' ? 800 : 600, color: activePanel === 'Activity' ? 'var(--primary)' : 'var(--text)' }}>
              <History size={20} /> Loyal Points
            </li>
            <li onClick={() => setActivePanel('Settings')} style={{ padding: '1rem 0', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', borderBottom: '1px solid #eee', fontWeight: activePanel === 'Settings' ? 800 : 600, color: activePanel === 'Settings' ? 'var(--primary)' : 'var(--text)' }}>
              <Settings size={20} /> Settings
            </li>
            {isAdmin && (
              <li onClick={() => setActivePanel('Management')} style={{ padding: '1rem 0', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', borderBottom: '1px solid #eee', fontWeight: activePanel === 'Management' ? 800 : 600, color: activePanel === 'Management' ? 'var(--secondary)' : 'var(--text)' }}>
                <Palette size={20} /> Site Admin
              </li>
            )}
            <li style={{ padding: '1rem 0', display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', color: 'red' }} onClick={handleLogout}>
              <LogOut size={20} /> Logout
            </li>
          </ul>
        </aside>

        <section className="glass-card" style={{ padding: '2rem' }}>
          {activePanel === 'Overview' ? (
            <div className="db-fade">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                {/* Loyalty Card UI */}
                <div style={{ 
                  background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)', 
                  color: 'white', padding: '1.5rem', borderRadius: '20px', 
                  position: 'relative', overflow: 'hidden',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
                }}>
                  <div style={{ position: 'absolute', top: -20, right: -20, width: 120, height: 120, background: 'rgba(255,255,255,0.03)', borderRadius: '50%' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                    <div style={{ fontWeight: 800, letterSpacing: '2px', fontSize: '0.9rem', opacity: 0.8 }}>PREMIUM LOYALTY</div>
                    <KeyRound size={24} style={{ opacity: 0.5 }} />
                  </div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.25rem' }}>{user.points || 0}</div>
                  <div style={{ fontSize: '0.75rem', opacity: 0.7, marginBottom: '1.5rem' }}>SOUL POINTS BALANCE</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ flex: 1, height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2 }}>
                      <div style={{ width: `${Math.min(100, (user.points % 1000) / 10)}%`, height: '100%', background: 'var(--secondary)', borderRadius: 2 }} />
                    </div>
                    <span style={{ fontSize: '0.65rem', fontWeight: 700 }}>{1000 - (user.points % 1000)} til Next Reward</span>
                  </div>
                </div>

                {/* Quick Stats Grid */}
                <div style={{ display: 'grid', gridTemplateRows: '1fr 1fr', gap: '1rem' }}>
                  <div className="glass-card" style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '0.75rem', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', borderRadius: '12px' }}>
                      <Package size={20} />
                    </div>
                    <div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{orders.length}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>TOTAL ORDERS</div>
                    </div>
                  </div>
                  <div className="glass-card" style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '0.75rem', background: 'rgba(236, 72, 153, 0.1)', color: 'var(--secondary)', borderRadius: '12px' }}>
                      <Heart size={20} />
                    </div>
                    <div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{wishlist.length}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>WISHES SAVED</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-card" style={{ padding: '1.5rem' }}>
                <h3 style={{ marginTop: 0, marginBottom: '1.25rem', fontSize: '1.1rem' }}>Recent Activity</h3>
                {orders.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {orders.slice(0, 2).map(o => (
                      <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', border: '1px solid var(--border)', borderRadius: '12px' }}>
                        <div>
                          <div style={{ fontWeight: 700 }}>Order #{o.id}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(o.created_at).toLocaleDateString()}</div>
                        </div>
                        <div style={{ alignSelf: 'center', color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem' }}>{o.status}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted" style={{ fontSize: '0.9rem' }}>No recent activity to show.</p>
                )}
                <button 
                  onClick={() => setActivePanel('Orders')} 
                  style={{ width: '100%', marginTop: '1.5rem', padding: '0.75rem', background: 'transparent', border: '1px solid var(--border)', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', fontSize: '0.8rem' }}
                >
                  View All Orders
                </button>
              </div>
            </div>
          ) : activePanel === 'Settings' ? (
            <div style={{ display: 'grid', gap: '2rem' }}>
              <div>
                <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.6rem' }}><User size={18} /> Profile</h3>
                <form onSubmit={saveProfile} style={{ display: 'grid', gap: '1rem', maxWidth: 520 }}>
                  <input
                    type="text"
                    placeholder="Username"
                    value={profileForm.username}
                    onChange={(e) => setProfileForm((p) => ({ ...p, username: e.target.value }))}
                    required
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                    required
                  />
                  <button className="premium-btn" type="submit" disabled={profileSaving}>
                    {profileSaving ? 'Saving…' : 'Save changes'}
                  </button>
                </form>
              </div>

              <div>
                <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.6rem' }}><KeyRound size={18} /> Password</h3>
                <form onSubmit={changePassword} style={{ display: 'grid', gap: '1rem', maxWidth: 520 }}>
                  <input
                    type="password"
                    placeholder="Current password"
                    value={pwForm.old_password}
                    onChange={(e) => setPwForm((p) => ({ ...p, old_password: e.target.value }))}
                    required
                  />
                  <input
                    type="password"
                    placeholder="New password"
                    value={pwForm.new_password1}
                    onChange={(e) => setPwForm((p) => ({ ...p, new_password1: e.target.value }))}
                    required
                  />
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={pwForm.new_password2}
                    onChange={(e) => setPwForm((p) => ({ ...p, new_password2: e.target.value }))}
                    required
                  />
                  <button className="premium-btn" type="submit" disabled={pwSaving}>
                    {pwSaving ? 'Updating…' : 'Update password'}
                  </button>
                </form>
              </div>

              <div>
                <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Mail size={18} /> Newsletter Preferences</h3>
                <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: 520 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>Exclusive Soul Updates</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Get early access to new collections & VIP rewards.</div>
                  </div>
                  <button 
                    onClick={() => {
                      productAPI.subscribeNewsletter(user.email);
                      alert('You have been successfully added to our inner circle.');
                    }}
                    style={{ 
                      padding: '0.5rem 1rem', borderRadius: '20px', border: '1px solid var(--primary)', 
                      background: 'transparent', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer' 
                    }}
                  >
                    SUBSCRIBE
                  </button>
                </div>
              </div>
            </div>
          ) : activePanel === 'Management' ? (
            <div style={{ display: 'grid', gap: '2rem' }}>
              <div>
                <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Palette size={18} /> Theme (global)</h3>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <button
                    className="premium-btn"
                    type="button"
                    onClick={() => setGlobalTheme('light')}
                    style={{ background: siteSettings?.theme === 'light' ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : '#fff', color: siteSettings?.theme === 'light' ? '#fff' : 'var(--text)', border: siteSettings?.theme === 'light' ? 'none' : '1px solid var(--border)' }}
                  >
                    Light
                  </button>
                  <button
                    className="premium-btn"
                    type="button"
                    onClick={() => setGlobalTheme('dark')}
                    style={{ background: siteSettings?.theme === 'dark' ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : '#fff', color: siteSettings?.theme === 'dark' ? '#fff' : 'var(--text)', border: siteSettings?.theme === 'dark' ? 'none' : '1px solid var(--border)' }}
                  >
                    Dark
                  </button>
                  <span className="text-muted" style={{ fontWeight: 600 }}>Current: {siteSettings?.theme || 'light'}</span>
                </div>
              </div>

              <div>
                <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.6rem' }}><ImageIcon size={18} /> Background image</h3>
                <p className="text-muted" style={{ marginTop: '0.5rem' }}>This changes the home hero background.</p>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ width: 160, height: 92, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border)', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {siteSettings?.hero_background ? (
                      <img src={siteSettings.hero_background} alt="Current background" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <ImageIcon size={24} style={{ color: 'var(--text-muted)' }} />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <input type="file" accept="image/*" onChange={(e) => setBgFile(e.target.files?.[0] || null)} />
                    <div className="text-muted" style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                      {bgFile ? bgFile.name : 'Choose an image file.'}
                    </div>
                  </div>
                  <button className="premium-btn" type="button" disabled={!bgFile || bgSaving} onClick={updateBackground}>
                    <Upload size={18} /> {bgSaving ? 'Saving…' : 'Save'}
                  </button>
                </div>
              </div>

              <div>
                <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Settings size={18} /> Contact details (footer)</h3>
                <form onSubmit={saveContactDetails} style={{ display: 'grid', gap: '1rem', maxWidth: 680 }}>
                  <textarea
                    rows={4}
                    placeholder="Address (multi-line)"
                    value={contactForm.contact_address}
                    onChange={(e) => setContactForm((p) => ({ ...p, contact_address: e.target.value }))}
                    style={{ width: '100%', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--glass)', color: 'var(--text)' }}
                  />
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <input
                      type="text"
                      placeholder="Cell phone"
                      value={contactForm.contact_phone_cell}
                      onChange={(e) => setContactForm((p) => ({ ...p, contact_phone_cell: e.target.value }))}
                      style={{ flex: 1, minWidth: 220 }}
                    />
                    <input
                      type="text"
                      placeholder="Tel phone"
                      value={contactForm.contact_phone_tel}
                      onChange={(e) => setContactForm((p) => ({ ...p, contact_phone_tel: e.target.value }))}
                      style={{ flex: 1, minWidth: 220 }}
                    />
                  </div>
                  <input
                    type="email"
                    placeholder="Contact email"
                    value={contactForm.contact_email}
                    onChange={(e) => setContactForm((p) => ({ ...p, contact_email: e.target.value }))}
                  />
                  <button className="premium-btn" type="submit" disabled={contactSaving}>
                    {contactSaving ? 'Saving…' : 'Save contact details'}
                  </button>
                </form>
              </div>
            </div>
          ) : activePanel === 'Orders' ? (
            <div className="orders-panel">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Package size={20} /> Order History</h3>
              {orders.length > 0 ? (
                <div style={{ display: 'grid', gap: '1.5rem', marginTop: '1.5rem' }}>
                  {orders.map(order => (
                    <div key={order.id} className="glass-card" style={{ padding: '1.5rem', border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>Order #{order.id}</div>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{new Date(order.created_at).toLocaleDateString()}</div>
                        </div>
                        <div style={{ padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700, background: 'var(--primary)', color: 'white' }}>
                          {order.status}
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.2rem' }}>
                        {order.items.slice(0, 3).map(item => (
                          <div key={item.id} style={{ width: '40px', height: '40px', borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                            <img src={item.product_details?.images?.[0]?.image || item.product_details?.images?.[0]?.image_url} alt={item.product_details?.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                        ))}
                        {order.items.length > 3 && <div style={{ fontSize: '0.8rem', alignSelf: 'center' }}>+{order.items.length - 3} more</div>}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: '1rem', alignItems: 'center' }}>
                        <div style={{ fontSize: '0.85rem' }}>
                          <strong>Total:</strong> {order.total_amount} ZAR
                        </div>
                        <button className="premium-btn" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>View Details</button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  <Package size={48} style={{ marginBottom: '1rem', opacity: 0.35 }} />
                  <p>No orders found yet.</p>
                </div>
              )}
            </div>
          ) : activePanel === 'Wishlist' ? (
            <div className="wishlist-panel">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}><Heart size={20} /> My Wishlist</h3>
              {wishlist.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
                  {wishlist.map(product => (
                    <div key={product.id} className="glass-card" style={{ padding: '1rem', textAlign: 'center' }}>
                      <div style={{ position: 'relative', height: '140px', marginBottom: '1rem', borderRadius: '8px', overflow: 'hidden' }}>
                        <img src={product.images?.[0]?.image || product.images?.[0]?.image_url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <button 
                          onClick={() => toggleWishlist(product)}
                          style={{ position: 'absolute', top: '5px', right: '5px', background: 'white', border: 'none', borderRadius: '50%', padding: '0.3rem', cursor: 'pointer', display: 'flex', color: 'red' }}
                        >
                          <Heart size={16} fill="red" />
                        </button>
                      </div>
                      <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>{product.name}</h4>
                      <p style={{ fontWeight: 800, color: 'var(--primary)', marginBottom: '1rem' }}>{product.price} ZAR</p>
                      <button className="premium-btn" style={{ width: '100%', padding: '0.6rem', fontSize: '0.8rem' }}>View Essence</button>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  <Heart size={48} style={{ marginBottom: '1rem', opacity: 0.35 }} />
                  <p>Your luxury wishlist is empty.</p>
                </div>
              )}
            </div>
          ) : (
            <>
              <h3>Points & Activity</h3>
              {loading ? (
                <p>Loading transactions...</p>
              ) : history.length > 0 ? (
                <div style={{ marginTop: '1.5rem' }}>
                  {history.map(tx => (
                    <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', marginBottom: '0.5rem', background: 'rgba(255,255,255,0.5)', borderRadius: '12px', border: '1px solid #eee' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        {tx.points > 0 ? <TrendingUp color="green" size={18} /> : <TrendingDown color="red" size={18} />}
                        <div>
                          <div style={{ fontWeight: '600' }}>{tx.description}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(tx.created_at).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <div style={{ fontWeight: 'bold', color: tx.points > 0 ? 'green' : 'red' }}>
                        {tx.points > 0 ? '+' : ''}{tx.points}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  <History size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                  <p>No point transactions found.</p>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default Profile;
