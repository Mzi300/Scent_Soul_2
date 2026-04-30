import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, Heart, ShoppingCart, ArrowLeft } from 'lucide-react';
import { productAPI } from '../services/api';
import { useCart } from '../store/CartContext';
import { useWishlist } from '../store/WishlistContext';

const getImageUrl = (img) => {
  if (img?.image_url) return img.image_url;
  if (img?.image) {
    if (img.image.startsWith('http')) return img.image;
    return `https://scent.livenetstudios.co.za/storage/${img.image}`;
  }
  return '';
};

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(null);
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await productAPI.getProduct(slug);
        setProduct(response.data);
        const feat = response.data.images?.find(img => img.is_feature) || response.data.images?.[0];
        setActiveImage(feat ? getImageUrl(feat) : null);
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  if (loading) return <div className="db-fade" style={{ textAlign: 'center', padding: '5rem' }}>Loading premium product...</div>;
  if (!product) return <div style={{ textAlign: 'center', padding: '5rem' }}>Product not found.</div>;

  const wishlisted = isInWishlist(product.id);

  const handleAdd = () => {
    addToCart(product);
    navigate('/cart');
  };

  return (
    <div className="product-detail-page db-fade grid" style={{ gridTemplateColumns: '1fr 1fr', padding: '4rem', gap: '3rem' }}>
      <div className="product-images">
        <div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', background: 'var(--bg)' }}>
          <img
            src={activeImage || 'https://images.unsplash.com/photo-1594035910387-fea47794261f?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80'}
            alt={product.name}
            style={{ width: '100%', maxHeight: '500px', objectFit: 'contain' }}
          />
        </div>
        <div className="thumbnails" style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', flexWrap: 'wrap' }}>
          {product.images.map(img => {
            const url = getImageUrl(img);
            return (
              <img
                key={img.id}
                src={url}
                alt="thumb"
                onClick={() => setActiveImage(url)}
                style={{
                  width: '72px', height: '72px', cursor: 'pointer', objectFit: 'cover',
                  borderRadius: '8px', border: activeImage === url ? '2px solid var(--primary)' : '2px solid var(--border)',
                  opacity: activeImage === url ? 1 : 0.6,
                  transition: 'all 0.2s ease'
                }}
              />
            );
          })}
        </div>
      </div>

      <div className="product-info" style={{ paddingLeft: '2rem' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          <ArrowLeft size={16} /> Back to products
        </button>
        <p className="text-muted" style={{ textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.1em', fontSize: '0.85rem' }}>{product.category_name}</p>
        <h1 style={{ fontSize: '2.5rem', margin: '0.5rem 0 1rem' }}>{product.name}</h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', color: '#fbbf24' }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={18}
                fill={star <= Math.round(product.rating || 0) ? "#fbbf24" : "none"}
                strokeWidth={star <= Math.round(product.rating || 0) ? 0 : 2}
              />
            ))}
          </div>
          <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            {product.rating ? parseFloat(product.rating).toFixed(1) : '0.0'} ({product.num_reviews || 0} reviews)
          </span>
        </div>

        <p style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent)', marginBottom: '0.25rem' }}>
          R{product.price}
          <span className="text-muted" style={{ fontWeight: 600, fontSize: '0.9rem', marginLeft: '0.5rem' }}>(ZAR, VAT incl.)</span>
        </p>

        <div className="description" style={{ margin: '2rem 0', lineHeight: '1.8', color: 'var(--text-muted)' }}>
          {product.description}
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="premium-btn" onClick={handleAdd} style={{ flex: 1, padding: '1.25rem', justifyContent: 'center', gap: '0.75rem' }}>
            <ShoppingCart size={20} /> ADD TO CART
          </button>
          <button
            onClick={() => toggleWishlist(product)}
            style={{
              padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border)',
              background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: wishlisted ? '#ef4444' : 'var(--text-muted)',
              transition: 'all 0.2s ease'
            }}
          >
            <Heart size={20} fill={wishlisted ? '#ef4444' : 'none'} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
