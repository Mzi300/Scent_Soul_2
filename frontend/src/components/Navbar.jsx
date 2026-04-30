import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, User as UserIcon, Search, Menu, LogOut, X } from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { useCart } from '../store/CartContext';
import logo from '../assets/logo.png';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = user && (user.is_staff || ['ADMIN', 'STAFF'].includes(String(user.role || '').toUpperCase()));
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Auto-close mobile menu on navigation
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (searchParams.get('search') === 'true') {
      setIsSearchOpen(true);
    }
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${searchQuery}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="glass-card" style={{ 
      position: 'sticky', top: 0, zIndex: 1000, 
      display: 'flex', justifyContent: 'space-between', 
      alignItems: 'center', padding: '1rem 2rem', margin: '1rem' 
    }}>
      <div className="logo">
        <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
          <img 
            src={logo} 
            alt="Scent & Soul Logo" 
            style={{ height: '45px', width: 'auto', transition: 'transform 0.3s ease' }} 
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          />
        </Link>
      </div>
      
      {!isSearchOpen ? (
        <div className={`nav-links ${isMobileMenuOpen ? 'mobile-open' : ''}`} style={{ display: 'flex', gap: '2rem' }}>
          <Link to="/products?category=fragrances" style={{ textDecoration: 'none', color: 'var(--text)' }}>Fragrances</Link>
          <Link to="/products?category=homeware" style={{ textDecoration: 'none', color: 'var(--text)' }}>Homeware</Link>
          <Link to="/products?category=clothes" style={{ textDecoration: 'none', color: 'var(--text)' }}>Clothes</Link>
          <Link to="/products?category=toiletries" style={{ textDecoration: 'none', color: 'var(--text)' }}>Toiletries</Link>
          
          {/* Mobile-only session links */}
          <div className="show-mobile" style={{ borderTop: '1px solid var(--border)', marginTop: '1rem', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {user ? (
              <>
                <Link to="/profile" style={{ textDecoration: 'none', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <UserIcon size={20} /> My Profile
                </Link>
                {isAdmin && (
                  <Link to="/dashboard" style={{ textDecoration: 'none', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <LayoutDashboard size={20} /> Admin Dashboard
                  </Link>
                )}
                <div onClick={handleLogout} style={{ textDecoration: 'none', color: 'red', display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
                  <LogOut size={20} /> Logout
                </div>
              </>
            ) : (
              <Link to="/login" style={{ textDecoration: 'none', color: 'var(--primary)', fontWeight: 'bold' }}>LOGIN / JOIN</Link>
            )}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSearch} style={{ flex: 1, margin: '0 2rem', position: 'relative' }}>
          <input 
            type="text" 
            autoFocus
            placeholder="Search premium collections..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ 
              width: '100%', padding: '0.8rem 1.5rem', borderRadius: '30px', 
              border: '1px solid var(--border)', background: 'var(--glass)',
              color: 'var(--text)'
            }} 
          />
          <X 
            size={20} 
            style={{ position: 'absolute', right: '15px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: 'var(--text-muted)' }} 
            onClick={() => setIsSearchOpen(false)}
          />
        </form>
      )}

      <div className="nav-actions" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        <Search size={20} cursor="pointer" onClick={() => setIsSearchOpen(!isSearchOpen)} />
        {isAdmin && (
          <Link to="/dashboard" title="Admin Dashboard" aria-label="Admin Dashboard" className="hide-mobile">
            <LayoutDashboard size={20} color="var(--text)" />
          </Link>
        )}
        <Link to="/cart" className="cart-link">
          <ShoppingCart size={20} color="var(--text)" />
          {cartCount > 0 && <span className="cart-badge">{cartCount > 9 ? '9+' : cartCount}</span>}
        </Link>
        {user ? (
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }} className="hide-mobile">
            {isAdmin && (
              <span style={{ 
                fontSize: '0.65rem', fontWeight: 800, color: 'white', background: 'var(--primary)', 
                padding: '2px 8px', borderRadius: '4px', letterSpacing: '1px' 
              }}>ADMIN</span>
            )}
            <Link to="/profile"><UserIcon size={20} color="var(--text)" cursor="pointer" /></Link>
            <LogOut size={20} color="var(--text)" cursor="pointer" onClick={handleLogout} />
          </div>
        ) : (
          <Link to="/login" className="hide-mobile" style={{ textDecoration: 'none', color: 'var(--text)', fontWeight: 'bold' }}>LOGIN</Link>
        )}
        <div className="mobile-menu-toggle" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
