import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { productAPI } from '../services/api';
import { useAuth } from '../store/AuthContext';
import ProductCard from '../components/ProductCard';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [brandsList, setBrandsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const role = String(user?.role || '').toUpperCase();
  const isAdmin = user?.is_staff || role === 'ADMIN' || role === 'STAFF';

  const category = searchParams.get('category');
  const search = searchParams.get('search');
  const brand = searchParams.get('brand');
  const filter = searchParams.get('filter'); // Handled as 'brands' in footer links

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        if (filter === 'brands') {
          const response = await productAPI.getBrands();
          setBrandsList(response.data);
        } else {
          const params = {};
          if (category) params.category_slug = category;
          if (search && search !== 'true') params.search = search;
          if (brand) params.brand = brand;
          
          const response = await productAPI.getProducts(params);
          setProducts(response.data.results || response.data);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [category, search, brand, filter]);

  const getPageTitle = () => {
    if (category) return category.replace(/-/g, ' ');
    if (brand) return `Brand: ${brand}`;
    if (search && search !== 'true') return `Search: ${search}`;
    if (filter === 'brands') return 'Our Brands';
    if (search === 'true') return 'Search Catalog';
    return 'All Products';
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '5rem' }}>Loading premium collection...</div>;

  // Dedicated Brands View
  if (filter === 'brands') {
    return (
      <div className="product-list-page db-fade">
        <header style={{ padding: '4rem 2rem', textAlign: 'center', maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <h1 style={{ textTransform: 'uppercase', letterSpacing: '4px', fontSize: '2.5rem', margin: 0 }}>Our Brands</h1>
          </div>
          <p className="text-muted">Explore the collection of world-class fragrance houses.</p>
        </header>

        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', padding: '0 2rem' }}>
          {brandsList.length > 0 ? (
            brandsList.map(brandName => (
              <div 
                key={brandName} 
                className="glass-card" 
                onClick={() => navigate(`/products?brand=${brandName}`)}
                style={{ 
                  padding: '3rem 2rem', textAlign: 'center', cursor: 'pointer', 
                  border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', 
                  alignItems: 'center', gap: '1.5rem' 
                }}
              >
                <div style={{ 
                  width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary)', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
                  fontSize: '1.5rem', fontWeight: 800, border: '2px solid var(--accent)'
                }}>
                  {brandName.charAt(0)}
                </div>
                <h3 style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>{brandName}</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600 }}>DISCOVER COLLECTION</span>
              </div>
            ))
          ) : (
            <p style={{ textAlign: 'center', gridColumn: '1/-1' }}>No brands registered in the catalog yet.</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="product-list-page db-fade">
      <header style={{ padding: '4rem 2rem', textAlign: 'center', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '2rem', flexWrap: 'wrap' }}>
          <h1 style={{ textTransform: 'uppercase', letterSpacing: '4px', fontSize: '2.5rem', margin: 0 }}>
            {getPageTitle()}
          </h1>
          {isAdmin && (
            <button 
              className="premium-btn" 
              onClick={() => navigate('/dashboard?tab=Products&action=new')}
              style={{ 
                display: 'flex', alignItems: 'center', gap: '8px', 
                padding: '1rem 2rem', whiteSpace: 'nowrap',
                background: 'var(--primary)', color: 'white',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                border: 'none', borderRadius: '12px', cursor: 'pointer',
                fontSize: '0.85rem', fontWeight: 800, transform: 'translateY(-2px)',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
            >
              <Plus size={20} /> ADD NEW PRODUCT
            </button>
          )}
        </div>
        {search === 'true' && (
          <div style={{ maxWidth: '600px', margin: '2rem auto' }}>
            <div style={{ position: 'relative', marginBottom: '1rem' }}>
              <input 
                type="text" 
                placeholder="Type to search catalog..." 
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSearchParams({ search: e.target.value });
                  }
                }}
                style={{ 
                  width: '100%', padding: '1.2rem 2rem', borderRadius: '16px',
                  border: '1px solid var(--border)', background: 'var(--card)',
                  color: 'var(--text)', fontSize: '1.1rem', boxShadow: 'var(--shadow-lg)'
                }}
              />
              <p className="text-muted" style={{ marginTop: '1rem', fontSize: '0.8rem' }}>
                Press ENTER to search the premium fragrance database.
              </p>
            </div>
          </div>
        )}
      </header>
      
      <div className="grid">
        {products.length > 0 ? (
          products.map(product => (
            <ProductCard 
              key={product.id} 
              product={product} 
              onProductDeleted={(id) => setProducts(prev => prev.filter(p => p.id !== id))} 
            />
          ))
        ) : (
          <div style={{ textAlign: 'center', gridColumn: '1/-1', padding: '4rem' }}>
             <p className="text-muted">No products found matching your search criteria.</p>
             <button className="premium-btn" style={{ margin: '2rem auto' }} onClick={() => navigate('/products')}>VIEW ALL PRODUCTS</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductList;
