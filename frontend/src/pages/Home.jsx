import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles, Home as HomeIcon, Shirt, Droplets, Shield, Truck, Star, Mail } from 'lucide-react';
import heroBg from '../assets/hero_bg.png';
import { productAPI } from '../services/api';
import NewsletterForm from '../components/NewsletterForm';
import ProductCard from '../components/ProductCard';

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const rgbToHex = (r, g, b) =>
  `#${[r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('')}`;

const luminance = (r, g, b) => {
  const a = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
};

const extractPaletteFromImage = async (src) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';

  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
    img.src = src;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  const targetW = 96;
  const scale = targetW / img.width;
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  canvas.width = w;
  canvas.height = h;
  ctx.drawImage(img, 0, 0, w, h);

  const data = ctx.getImageData(0, 0, w, h).data;
  const buckets = new Map();

  // Quantize and count; skip transparent pixels.
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 220) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Drop near-grays a bit (keeps palette vibrant).
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max - min;
    if (sat < 12) continue;

    // 4-bit per channel quantization
    const qr = r >> 4;
    const qg = g >> 4;
    const qb = b >> 4;
    const key = (qr << 8) | (qg << 4) | qb;

    const prev = buckets.get(key);
    if (prev) {
      prev.count += 1;
      prev.r += r;
      prev.g += g;
      prev.b += b;
    } else {
      buckets.set(key, { count: 1, r, g, b });
    }
  }

  const sorted = [...buckets.values()]
    .map((v) => ({ ...v, r: v.r / v.count, g: v.g / v.count, b: v.b / v.count }))
    .sort((a, b) => b.count - a.count);

  // Pick 3 usable colors: primary (not too dark/light), secondary, accent (more vivid)
  const usable = sorted.filter((c) => {
    const lum = luminance(c.r, c.g, c.b);
    return lum > 0.12 && lum < 0.88;
  });
  if (!usable.length) return null;

  const primary = usable[0];
  const secondary = usable.find((c) => Math.abs(luminance(c.r, c.g, c.b) - luminance(primary.r, primary.g, primary.b)) > 0.08) || usable[0];
  const accent = usable.find((c) => {
    const max = Math.max(c.r, c.g, c.b);
    const min = Math.min(c.r, c.g, c.b);
    return (max - min) > 55;
  }) || secondary;

  return {
    primary: rgbToHex(primary.r, primary.g, primary.b),
    secondary: rgbToHex(secondary.r, secondary.g, secondary.b),
    accent: rgbToHex(accent.r, accent.g, accent.b),
  };
};

const Home = () => {
  const navigate = useNavigate();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [catalogues, setCatalogues] = useState([]);
  const [heroUrl, setHeroUrl] = useState(null);

  useEffect(() => {
    productAPI.getProducts({ is_featured: true })
      .then(res => setFeaturedProducts(res.data.results || res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    productAPI.getCategories()
      .then(res => setCatalogues(res.data.results || res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    productAPI.getSiteSettings()
      .then(res => setHeroUrl(res.data?.hero_background || null))
      .catch(() => {});
  }, []);

  const effectiveHero = useMemo(() => heroUrl || heroBg, [heroUrl]);

  useEffect(() => {
    let cancelled = false;
    extractPaletteFromImage(effectiveHero)
      .then((palette) => {
        if (cancelled || !palette) return;
        const root = document.documentElement;
        root.style.setProperty('--hero-primary', palette.primary);
        root.style.setProperty('--hero-secondary', palette.secondary);
        root.style.setProperty('--hero-accent', palette.accent);
        // Keep existing --primary for components that already use it.
        root.style.setProperty('--primary', palette.primary);
        root.style.setProperty('--secondary', palette.secondary);
        root.style.setProperty('--accent', palette.accent);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [effectiveHero]);

  const iconForSlug = (slug) => {
    const s = String(slug || '').toLowerCase();
    if (s.includes('fragrance') || s.includes('perfume')) return <Sparkles />;
    if (s.includes('home')) return <HomeIcon />;
    if (s.includes('cloth') || s.includes('apparel')) return <Shirt />;
    if (s.includes('toilet') || s.includes('bath') || s.includes('body')) return <Droplets />;
    return <Sparkles />;
  };

  const brandValues = [
    { icon: <Shield size={32} />, title: 'Authentic Luxury',  desc: 'Every product is sourced directly from premium brands with 100% authenticity guaranteed.', color: '#6366f1' },
    { icon: <Star   size={32} />, title: 'Curated Selection', desc: 'Our experts hand-pick only the finest fragrances and lifestyle products for your collection.', color: '#d4af37' },
    { icon: <Truck  size={32} />, title: 'Premium Delivery',  desc: 'Discreet, protective packaging delivered to your door — because your order deserves care.', color: '#10b981' },
  ];

  return (
    <div className="home-container">

      {/* ── Hero ── */}
      <section style={{
        minHeight: '85vh', display: 'flex', alignItems: 'center',
        padding: '0 10%', backgroundImage: `url(${effectiveHero})`,
        backgroundSize: 'cover', backgroundPosition: 'center',
        position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(5,7,20,0.75) 0%, rgba(10,10,40,0.55) 60%, rgba(0,0,0,0.3) 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(1200px circle at 10% 20%, color-mix(in srgb, var(--hero-primary) 38%, transparent), transparent 55%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(900px circle at 70% 65%, color-mix(in srgb, var(--hero-secondary) 30%, transparent), transparent 58%)' }} />
        <div className="hero-blend" />

        <div style={{ maxWidth: '600px', zIndex: 1, position: 'relative' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
            padding: '0.5rem 1rem', borderRadius: '20px',
            fontSize: '0.8rem', fontWeight: 600, color: '#fff',
            marginBottom: '2rem', border: '1px solid rgba(255,255,255,0.2)'
          }}>
            <Sparkles size={16} /> NEW COLLECTION 2026
          </div>

          <h1 style={{ fontSize: '4.5rem', lineHeight: 1.1, marginBottom: '1.5rem', color: '#fff', textShadow: '0 2px 20px rgba(0,0,0,0.4)' }}>
            Elevate Your <span style={{ color: '#d4af37' }}>Life</span> Through Essence.
          </h1>

          <p style={{ fontSize: '1.25rem', color: 'rgba(255,255,255,0.8)', marginBottom: '2.5rem', lineHeight: 1.6 }}>
            A curated selection of the world's finest fragrances and homeware, designed for those who seek perfection in every detail.
          </p>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="premium-btn" onClick={() => navigate('/products')} style={{ padding: '1rem 2rem' }}>
              Shop Collection <ArrowRight size={20} />
            </button>
            <button className="premium-btn" onClick={() => navigate('/products')}
              style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)', color: '#fff', padding: '1rem 2rem', border: '1px solid rgba(255,255,255,0.3)' }}>
              Explore Categories
            </button>
          </div>

          {/* Hero strip that inherits colors from background */}
          <div className="glass-card" style={{
            marginTop: '2.5rem',
            padding: '1.25rem 1.25rem',
            border: '1px solid rgba(255,255,255,0.22)',
            background: 'rgba(255,255,255,0.10)',
            color: '#fff'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                {(catalogues || []).slice(0, 4).map((c) => (
                  <button
                    key={c.id || c.slug}
                    onClick={() => navigate(`/products?category=${c.slug}`)}
                    style={{
                      border: '1px solid rgba(255,255,255,0.22)',
                      background: 'rgba(0,0,0,0.18)',
                      color: '#fff',
                      padding: '0.55rem 0.9rem',
                      borderRadius: 9999,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <span style={{ width: 10, height: 10, borderRadius: 9999, background: c.color_hex || 'var(--hero-accent)' }} />
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{c.name}</span>
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.75)', fontWeight: 600 }}>{catalogues.length} collections available</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section style={{ padding: '5rem 10%' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '3rem', textAlign: 'center' }}>Explore Categories</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
          {(catalogues.length ? catalogues : []).map(cat => (
            <div key={cat.id || cat.name} className="glass-card"
              style={{ padding: '2.5rem 1.5rem', textAlign: 'center', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}
              onClick={() => navigate(`/products?category=${cat.slug}`)}>
              <div style={{ width: '60px', height: '60px', borderRadius: '16px', backgroundColor: `${cat.color_hex || '#6366f1'}15`, color: cat.color_hex || '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {iconForSlug(cat.slug)}
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{cat.name}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Shop the best {cat.name.toLowerCase()}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Featured Products ── */}
      {featuredProducts.length > 0 && (
        <section style={{ padding: '0 10% 5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
            <div>
              <p style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem', letterSpacing: '0.1em' }}>HANDPICKED FOR YOU</p>
              <h2 style={{ fontSize: '2rem', margin: 0 }}>Featured Products</h2>
            </div>
            <button className="premium-btn" onClick={() => navigate('/products')} style={{ padding: '0.75rem 1.5rem' }}>
              View All <ArrowRight size={16} />
            </button>
          </div>

          <div className="grid">
            {featuredProducts.map(product => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onProductDeleted={() => setFeaturedProducts(prev => prev.filter(p => p.id !== product.id))}
              />
            ))}
          </div>
        </section>
      )}

      {/* ── Brand Values ── */}
      <section style={{ padding: '5rem 10%', background: 'var(--section-alt)' }}>
        <p style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem', textAlign: 'center', marginBottom: '0.75rem', letterSpacing: '0.1em' }}>THE SCENT &amp; SOUL PROMISE</p>
        <h2 style={{ fontSize: '2rem', textAlign: 'center', marginBottom: '3.5rem' }}>Why Choose Us</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
          {brandValues.map(v => (
            <div key={v.title} className="glass-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <div style={{
                width: '72px', height: '72px', borderRadius: '20px',
                background: `${v.color}18`, color: v.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 1.5rem'
              }}>
                {v.icon}
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.75rem' }}>{v.title}</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, fontSize: '0.95rem' }}>{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Unified Newsletter CTA ── */}
      <NewsletterForm variant="home" />
    </div>
  );
};

export default Home;
