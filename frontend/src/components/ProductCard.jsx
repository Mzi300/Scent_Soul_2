import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Edit2, Trash2, Star, Heart } from 'lucide-react';
import { useCart } from '../store/CartContext';
import { useAuth } from '../store/AuthContext';
import { useWishlist } from '../store/WishlistContext';
import { productAPI } from '../services/api';

const ProductCard = ({ product, onProductDeleted }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const navigate = useNavigate();

  const role = String(user?.role || '').toUpperCase();
  const isAdmin = user?.is_staff || role === 'ADMIN' || role === 'STAFF';
  const wishlisted = isInWishlist(product.id);

  const getImageUrl = () => {
    const feat = product.images?.find(img => img.is_feature) || product.images?.[0];
    if (feat?.image_url) return feat.image_url;
    if (feat?.image) {
      if (feat.image.startsWith('http')) return feat.image;
      return `https://scent.livenetstudios.co.za/storage/${feat.image}`;
    }
    return 'https://images.unsplash.com/photo-1594035910387-fea47794261f?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80';
  };

  const featureImage = getImageUrl();

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
    navigate('/cart');
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete ${product.name}?`)) return;
    try {
      await productAPI.deleteProduct(product.slug);
      if (onProductDeleted) onProductDeleted(product.id);
      else window.location.reload();
    } catch (err) {
      alert("Failed to delete product.");
    }
  };

  const handleEdit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/dashboard?tab=Products&edit=${product.id}`);
  };

  return (
    <div className="glass-card product-card" style={{
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      position: 'relative',
      border: isAdmin ? '2px solid var(--primary)' : '1px solid var(--border)'
    }}>
      <Link to={`/product/${product.slug}`} style={{ textDecoration: 'none', color: 'inherit', flex: 1 }}>
        <div style={{ position: 'relative', height: '180px', backgroundColor: '#f1f5f9', overflow: 'hidden' }}>
          <img
            src={featureImage}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s ease' }}
            onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
          />
          {/* Wishlist Heart */}
          <button className="wishlist-btn" onClick={handleWishlist} aria-label="Toggle wishlist">
            <Heart size={14} color={wishlisted ? '#ef4444' : '#64748b'} fill={wishlisted ? '#ef4444' : 'none'} />
          </button>
          <div style={{
            position: 'absolute', top: '0.5rem', right: '0.5rem',
            background: 'white', padding: '0.2rem 0.5rem', borderRadius: '20px',
            fontSize: '0.6rem', fontWeight: 700, color: 'var(--primary)',
            boxShadow: 'var(--shadow-sm)', letterSpacing: '0.05em'
          }}>
            POPULAR
          </div>
        </div>
        <div style={{ padding: '0.75rem' }}>
          <div style={{ fontSize: '0.6rem', fontWeight: 600, color: 'var(--primary)', textTransform: 'uppercase', marginBottom: '0.3rem', letterSpacing: '0.05em' }}>
            {product.category_name || 'Premium Collection'}
          </div>
          <h3 style={{ margin: '0 0 0.4rem 0', fontSize: '0.9rem', lineHeight: 1.2, fontWeight: 700, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{product.name}</h3>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '0.5rem' }}>
            <div style={{ display: 'flex', color: '#fbbf24' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={10}
                  fill={star <= Math.round(product.rating || 0) ? "#fbbf24" : "none"}
                  strokeWidth={star <= Math.round(product.rating || 0) ? 0 : 2}
                />
              ))}
            </div>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>({product.num_reviews || 0})</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
            <span style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text)' }}>R{product.price}</span>
            <button className="premium-btn" onClick={handleAdd} style={{ padding: '0.4rem', borderRadius: '8px' }}>
              <ShoppingCart size={14} />
            </button>
          </div>
        </div>
      </Link>

      {isAdmin && (
        <div style={{
          display: 'flex', width: '100%', borderTop: '1px solid var(--border)',
          background: 'var(--bg)'
        }}>
          <button
            onClick={handleEdit}
            style={{
              flex: 1, padding: '8px', border: 'none', background: 'transparent',
              fontSize: '0.7rem', fontWeight: 800, color: 'var(--primary)',
              cursor: 'pointer', borderRight: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px'
            }}
          >
            <Edit2 size={12} /> EDIT
          </button>
          <button
            onClick={handleDelete}
            style={{
              flex: 1, padding: '8px', border: 'none', background: 'transparent',
              fontSize: '0.7rem', fontWeight: 800, color: '#ef4444',
              cursor: 'pointer', display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: '4px'
            }}
          >
            <Trash2 size={12} /> DELETE
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductCard;
