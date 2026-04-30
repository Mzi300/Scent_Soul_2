import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext';
import { CartProvider } from './store/CartContext';
import { WishlistProvider } from './store/WishlistContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Contact from './pages/Contact';
import UniversalInfoPage from './pages/UniversalInfoPage';
import ServicePages from './pages/ServicePages';
import Footer from './components/Footer';
import { useAuth } from './store/AuthContext';
import { productAPI } from './services/api';
import { useLocation } from 'react-router-dom';
import useAnalytics from './hooks/useAnalytics';

const AnalyticsTracker = () => {
  useAnalytics();
  return null;
};

const RequireAdmin = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ textAlign: 'center', padding: '5rem' }}>Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  const role = String(user.role || '').toUpperCase();
  const isAdmin = user.is_staff || role === 'ADMIN' || role === 'STAFF';
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
};

const ScrollToTop = () => {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

function App() {
  // Apply global site theme (set by admin) for every visitor.
  const [siteSettings, setSiteSettings] = React.useState(null);

  React.useLayoutEffect(() => {
    // 1. Instantly apply the cached theme or system preference to avoid white flashes
    const cached = localStorage.getItem('theme');
    if (cached === 'dark' || cached === 'light') {
      document.documentElement.setAttribute('data-theme', cached);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    }

    // 2. Fetch the global site settings (Admin override)
    productAPI.getSiteSettings()
      .then((res) => {
        setSiteSettings(res.data);
        const t = res.data?.theme;
        if (t === 'dark' || t === 'light') {
          document.documentElement.setAttribute('data-theme', t);
          localStorage.setItem('theme', t);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <Router>
            <AnalyticsTracker />
            <ScrollToTop />
            <div className="app-container">
              <Navbar />
              <main>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/products" element={<ProductList />} />
                  <Route path="/product/:slug" element={<ProductDetail />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/dashboard" element={<RequireAdmin><Dashboard /></RequireAdmin>} />
                  <Route path="/profile" element={<Profile />} />
                  
                  {/* Information & Legal */}
                  <Route path="/about" element={<UniversalInfoPage />} />
                  <Route path="/privacy" element={<UniversalInfoPage />} />
                  <Route path="/refunds" element={<UniversalInfoPage />} />
                  <Route path="/shipping" element={<UniversalInfoPage />} />
                  <Route path="/terms" element={<UniversalInfoPage />} />
                  <Route path="/disclaimer" element={<UniversalInfoPage />} />
                  <Route path="/store/bassonia" element={<UniversalInfoPage />} />

                  {/* Services & Contact */}
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/request-fragrance" element={<ServicePages type="REQUEST" />} />
                  <Route path="/faq" element={<ServicePages type="FAQ" />} />
                </Routes>
              </main>
              <Footer siteSettings={siteSettings} />
            </div>
          </Router>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
