import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import logo from '../assets/logo.png';
import {
  LayoutDashboard, ShoppingBag, Users, Settings, Plus, Package,
  X, Upload, Image as ImageIcon, Trash2, Edit2, Check, ChevronDown,
  TrendingUp, DollarSign, Star, RefreshCw, Search, Filter, Eye,
  AlertCircle, CheckCircle, Clock, Truck, XCircle, Store,
  Download, PieChart, MousePointer2, Send
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { productAPI, orderAPI, adminAPI } from '../services/api';
import './Dashboard.css';

/* ── helpers ── */
const statusColors = {
  PENDING:   { bg: '#fef3c7', color: '#d97706', icon: <Clock size={12}/> },
  PAID:      { bg: '#d1fae5', color: '#059669', icon: <CheckCircle size={12}/> },
  SHIPPED:   { bg: '#dbeafe', color: '#2563eb', icon: <Truck size={12}/> },
  DELIVERED: { bg: '#ede9fe', color: '#7c3aed', icon: <Star size={12}/> },
  CANCELLED: { bg: '#fee2e2', color: '#dc2626', icon: <XCircle size={12}/> },
};

const Badge = ({ status }) => {
  const s = statusColors[status] || { bg: '#f3f4f6', color: '#374151', icon: null };
  return (
    <span style={{
      display:'inline-flex', alignItems:'center', gap:'4px',
      background: s.bg, color: s.color,
      padding:'3px 10px', borderRadius:'9999px', fontSize:'0.72rem', fontWeight:700
    }}>
      {s.icon} {status}
    </span>
  );
};

/* ── Professional Header ── */
const DashHeader = ({ siteSettings, onNewProduct }) => {
  const [time, setTime] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const getGreeting = () => {
    const hour = time.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <header className="db-enhanced-header">
      <div className="db-header-left">
        <h1 className="db-greeting">{getGreeting()}, Admin</h1>
        <p className="db-date">{time.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>
      <div className="db-header-actions">
        <a href="/" target="_blank" rel="noreferrer" className="db-action-btn store">
          <Store size={16}/> <span>View Store</span>
        </a>
        <button className="db-action-btn primary" onClick={() => {
          if (typeof onNewProduct === 'function') onNewProduct();
        }}>
          <Plus size={16}/> <span>New Product</span>
        </button>
      </div>
    </header>
  );
};

/* ── Overview ── */
const OverviewTab = ({ stats, orders }) => {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const monthly = months.map((m, i) => {
    const sum = orders
      .filter(o => new Date(o.created_at).getMonth() === i && o.status !== 'CANCELLED')
      .reduce((s, o) => s + parseFloat(o.total_amount || 0), 0);
    return { m, sum };
  });
  const max = Math.max(...monthly.map(d => d.sum), 1);

  return (
    <div className="db-fade">
      {/* Internal Heading */}
      <div className="db-tab-header">
        <h2>Dashboard Overview</h2>
        <p>Real-time performance metrics and recent business activity.</p>
      </div>

      {/* stat cards */}
      <div className="db-stats-grid">
        {[
          { label:'Total Revenue', value:`R${stats.revenue?.toFixed(0) || 0}`, icon:<DollarSign size={22}/>, color:'#6366f1', trend: '+12.5%' },
          { label:'Total Orders',  value: stats.orders   || 0, icon:<ShoppingBag size={22}/>, color:'#ec4899', trend: '+3.2%' },
          { label:'Site Visits',   value: stats.today_visits || 0, icon:<TrendingUp size={22}/>,  color:'#f59e0b', trend: 'Live' },
          { label:'Customers',     value: stats.customers|| 0, icon:<Users size={22}/>,       color:'#10b981', trend: '+8.1%' },
        ].map(c => (
          <div key={c.label} className="db-stat-card glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }}>
              <div className="db-stat-icon" style={{ background: c.color+'22', color: c.color }}>{c.icon}</div>
              <span className="db-stat-trend" style={{ color: c.color }}>{c.trend}</span>
            </div>
            <div style={{ marginTop: '1rem' }}>
              <div className="db-stat-value">{c.value}</div>
              <div className="db-stat-label">{c.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="db-overview-layout">
        <div className="db-overview-main">
          {/* chart */}
          <div className="glass-card db-chart-card">
            <h3 className="db-section-title"><TrendingUp size={18}/> Revenue Analytics</h3>
            <div className="db-chart">
              {monthly.map(({ m, sum }) => (
                <div key={m} className="db-bar-wrap">
                  <div className="db-bar-val">R{sum > 0 ? sum.toFixed(0) : ''}</div>
                  <div className="db-bar-track">
                    <div className="db-bar-fill" style={{ height: `${(sum / max) * 100}%` }} />
                  </div>
                  <div className="db-bar-label">{m}</div>
                </div>
              ))}
            </div>
          </div>

          {/* recent orders */}
          <div className="glass-card" style={{ padding:'1.5rem' }}>
            <h3 className="db-section-title"><ShoppingBag size={18}/> Latest Sales</h3>
            <table className="db-table">
              <thead><tr><th>ID</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {orders.slice(0, 6).map(o => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td>{o.customer_name || o.user}</td>
                    <td>R{parseFloat(o.total_amount).toFixed(2)}</td>
                    <td><Badge status={o.status} /></td>
                    <td>{new Date(o.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="db-overview-side">
          {/* Activity Feed */}
          <div className="glass-card activity-feed">
            <h3 className="db-section-title"><RefreshCw size={16}/> System Activity</h3>
            <div className="activity-list">
              {orders.slice(0, 4).map(o => (
                <div key={o.id} className="activity-item">
                  <div className="activity-dot" style={{ background: statusColors[o.status]?.color || '#ccc' }} />
                  <div className="activity-text">
                    <p>Order <strong>#{o.id}</strong> received</p>
                    <span>{new Date(o.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              ))}
              <div className="activity-item">
                <div className="activity-dot alarm" />
                <div className="activity-text">
                  <p>Welcome to <strong>Soul Admin</strong></p>
                  <span>System startup</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stock Alerts */}
          <div className="glass-card stock-alerts">
            <h3 className="db-section-title"><AlertCircle size={16}/> Low Stock Alerts</h3>
            <div className="stock-list">
              {stats.lowStock?.length > 0 ? (
                stats.lowStock.slice(0, 5).map(p => (
                  <div key={p.id} className={`stock-item ${p.stock === 0 ? 'danger' : 'warning'}`}>
                    <Package size={14} />
                    <span style={{flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{p.name}</span>
                    <span className="stock-count">{p.stock === 0 ? 'OUT' : `${p.stock} left`}</span>
                  </div>
                ))
              ) : (
                <div style={{padding: '1rem', textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-muted)'}}>
                  <CheckCircle size={16} style={{marginBottom: 8, color: '#10b981'}}/><br/>
                  All stock levels healthy.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Products ── */
const ProductsTab = ({ products, categories, colors, sizes, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState({ name:'', price:'', stock:'', category:'', description:'' });
  const [colorInput, setColorInput] = useState('');
  const [sizeInput, setSizeInput] = useState('');
  const [newUploads, setNewUploads] = useState([]);
  const [remoteUrls, setRemoteUrls] = useState([]);
  const [urlInput, setUrlInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const handleOpenAdd = () => openAdd();
    const handleOpenEdit = (e) => openEdit(e.detail);
    window.addEventListener('open-add-product', handleOpenAdd);
    window.addEventListener('open-edit-product', handleOpenEdit);
    return () => {
      window.removeEventListener('open-add-product', handleOpenAdd);
      window.removeEventListener('open-edit-product', handleOpenEdit);
    };
  }, []);

  const openAdd = () => {
    setEditProduct(null);
    setForm({ name:'', price:'', stock:'', category:'', description:'' });
    setColorInput(''); setSizeInput(''); setNewUploads([]); setRemoteUrls([]); setUrlInput('');
    setIsModalOpen(true);
  };
  const openEdit = (p) => {
    setEditProduct(p);
    setForm({ name: p.name, price: p.price, stock: p.stock, category: p.category, description: p.description });
    setColorInput(p.colors?.map(c => c.name||c).join(', ') || '');
    setSizeInput(p.sizes?.map(s => s.name||s).join(', ') || '');
    setNewUploads([]); setRemoteUrls([]); setUrlInput('');
    setIsModalOpen(true);
  };

  const parseCsv = v => String(v||'').split(',').map(s=>s.trim()).filter(Boolean);

  const ensureColorIds = async names => {
    const existing = new Map(colors.map(c=>[String(c.name||'').toLowerCase(), c]));
    const ids = [];
    for (const name of names) {
      const hit = existing.get(name.toLowerCase());
      if (hit) { ids.push(hit.id); continue; }
      const r = await productAPI.createColor({ name });
      existing.set(name.toLowerCase(), r.data);
      ids.push(r.data.id);
    }
    return ids;
  };

  const ensureSizeIds = async names => {
    const existing = new Map(sizes.map(s=>[String(s.name||'').toLowerCase(), s]));
    const ids = [];
    for (const name of names) {
      const hit = existing.get(name.toLowerCase());
      if (hit) { ids.push(hit.id); continue; }
      const r = await productAPI.createSize({ name });
      existing.set(name.toLowerCase(), r.data);
      ids.push(r.data.id);
    }
    return ids;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const colorIds = await ensureColorIds(parseCsv(colorInput));
      const sizeIds  = await ensureSizeIds(parseCsv(sizeInput));
      
      const payload  = { 
        ...form, 
        price: parseFloat(form.price) || 0,
        stock: parseInt(form.stock) || 0,
        colors: colorIds, 
        sizes: sizeIds, 
        currency:'ZAR', 
        vat_inclusive:true 
      };

      let productId;
      if (editProduct) {
        const r = await productAPI.updateProduct(editProduct.slug, payload);
        productId = r.data.id;
      } else {
        const r = await productAPI.createProduct(payload);
        productId = r.data.id;
      }

      // 1. Process new file uploads
      for (const file of newUploads) {
        const fd = new FormData();
        fd.append('product', productId);
        fd.append('image', file);
        await productAPI.createProductImage(fd);
      }

      // 2. Process web URL images
      for (const url of remoteUrls) {
        const fd = new FormData();
        fd.append('product', productId);
        fd.append('image_url', url);
        await productAPI.createProductImage(fd);
      }

      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      const msg = err.response?.data ? JSON.stringify(err.response.data) : err.message;
      alert('Error saving product: ' + msg);
      console.error(err);
    } finally { setSaving(false); }
  };

  const handleDelete = async (slug) => {
    if (!confirm('Delete this product permanently?')) return;
    try { await productAPI.deleteProduct(slug); onRefresh(); }
    catch { alert('Failed to delete.'); }
  };

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setNewUploads(prev => [...prev, ...files]);

    // AI Intelligence: Process first image to populate details
    if (files[0]) {
      setIsGenerating(true);
      try {
        const fd = new FormData();
        fd.append('image', files[0]);
        if (form.name) fd.append('name', form.name);
        
        const r = await productAPI.generateDescriptionFromImage(fd);
        const { description, colors, sizes } = r.data || {};
        
        setForm(p => ({ ...p, description: description || p.description }));
        if (colors) setColorInput(colors);
        if (sizes) setSizeInput(sizes);
        
      } catch (err) {
        console.error('AI generation failed.', err);
      } finally { setIsGenerating(false); }
    }
  };

  const addUrlImage = () => {
    if (!urlInput.trim()) return;
    setRemoteUrls(prev => [...prev, urlInput.trim()]);
    setUrlInput('');
  };

  const removeExistingImage = async (imageId) => {
    if (!confirm('Remove this image?')) return;
    try {
      await productAPI.deleteProductImage(imageId);
      // Immediately update local UI so user sees the change
      if (editProduct) {
        setEditProduct(prev => ({
          ...prev,
          images: prev.images.filter(img => img.id !== imageId)
        }));
      }
      onRefresh();
    } catch { alert('Failed to remove image.'); }
  };

  const setFeatureImage = async (imageId) => {
    try {
      await productAPI.updateProductImage(imageId, { is_feature: true });
      // Immediately update local UI
      if (editProduct) {
        setEditProduct(prev => ({
          ...prev,
          images: prev.images.map(img => ({
            ...img,
            is_feature: img.id === imageId
          }))
        }));
      }
      onRefresh();
    } catch { alert('Failed to set main image.'); }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="db-fade">
      <div className="db-tab-header">
        <h2>Product Management</h2>
        <p>Manage your inventory, AI descriptions, and product variants.</p>
      </div>
      <div className="db-toolbar">
        <div className="db-search">
          <Search size={16} />
          <input placeholder="Search products…" value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <button className="premium-btn" onClick={openAdd}><Plus size={18}/> Add Product</button>
      </div>

      <div className="glass-card" style={{padding:'1rem', overflowX:'auto'}}>
        <table className="db-table">
          <thead><tr>
            <th>Product</th><th>Category</th><th>Price (ZAR)</th><th>Stock</th><th>Actions</th>
          </tr></thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id}>
                <td>
                  <div style={{display:'flex',alignItems:'center',gap:'0.75rem'}}>
                    <div className="db-thumb">
                      {p.images?.[0]?.image
                        ? <img src={p.images[0].image} alt={p.name}/>
                        : <ImageIcon size={16} style={{color:'#aaa'}}/>}
                    </div>
                    <div>
                      <div style={{fontWeight:600}}>{p.name}</div>
                      {p.colors?.length > 0 && (
                        <div style={{display:'flex',gap:4,marginTop:3}}>
                          {p.colors.slice(0,4).map(c=>(
                            <span key={c.id||c} style={{
                              display:'inline-block',width:10,height:10,borderRadius:'50%',
                              background: c.hex_code||'#ccc',border:'1px solid #ddd'
                            }}/>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td>{p.category_details?.name || '—'}</td>
                <td style={{fontWeight:700}}>R{parseFloat(p.price).toFixed(2)}</td>
                <td>
                  <span style={{
                    color: p.stock < 5 ? '#dc2626' : p.stock < 20 ? '#d97706' : '#059669',
                    fontWeight:700
                  }}>{p.stock}</span>
                </td>
                <td>
                  <div style={{display:'flex',gap:'0.5rem'}}>
                    <button className="db-icon-btn edit" onClick={()=>openEdit(p)}><Edit2 size={15}/></button>
                    <button className="db-icon-btn delete" onClick={()=>handleDelete(p.slug)}><Trash2 size={15}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="db-overlay">
          <form onSubmit={handleSubmit} className="glass-card db-modal" style={{ maxWidth: '900px' }}>
            <div className="db-modal-header">
              <h2>{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button type="button" className="db-close-btn" onClick={()=>setIsModalOpen(false)}><X size={20}/></button>
            </div>
            
            <div className="db-modal-body" style={{ maxHeight: '80vh', overflowY: 'auto', paddingTop: '1.5rem' }}>
              
              {/* STEP 1: AI GENERATOR */}
              <div className="db-form-section" style={{ marginBottom: '2rem', border: '2px dashed var(--primary)', background: 'var(--primary-glow)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ margin: 0, color: 'var(--primary)', fontSize: '1rem' }}>
                    <RefreshCw size={18} style={{ marginRight: 8, verticalAlign: 'middle' }}/> 
                    Step 1: AI Product Intelligence
                  </h3>
                  {isGenerating && (
                    <span className="db-badge" style={{ background: 'var(--primary)', color: '#fff', fontSize: '0.7rem' }}>AI IS ANALYZING...</span>
                  )}
                </div>
                
                <div className="db-dropzone" onClick={()=>document.getElementById('aiInput').click()} style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.05)' }}>
                  {isGenerating ? (
                    <RefreshCw size={32} className="db-spinner-icon" style={{ color: 'var(--primary)' }}/>
                  ) : (
                    <Upload size={32} style={{ color: 'var(--primary)' }}/>
                  )}
                  <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)' }}>
                      {isGenerating ? 'Analyzing Essence & Details...' : 'Click or Drop Image to Autocomplete Product'}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      AI will automatically suggest description, colors, and smart sizes (ML, G, S/M/L)
                    </div>
                  </div>
                  <input id="aiInput" type="file" hidden accept="image/*" onChange={handleFileSelect}/>
                </div>
              </div>

              <div className="db-form-grid">
                
                {/* Basic Info */}
                <div className="db-form-section">
                  <h3><Package size={16}/> Basic Information</h3>
                  <div className="db-input-group">
                    <label>Product Name</label>
                    <input required placeholder="e.g. Lavender Soul Perfume" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
                  </div>
                  <div className="db-input-group">
                    <label>Category</label>
                    <select required value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>
                      <option value="">Select Category</option>
                      {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="db-input-group">
                      <label>Price (ZAR)</label>
                      <input type="number" required placeholder="0.00" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/>
                    </div>
                    <div className="db-input-group">
                      <label>Stock</label>
                      <input type="number" required placeholder="0" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}/>
                    </div>
                  </div>
                </div>

                {/* Attributes */}
                <div className="db-form-section">
                  <h3><Settings size={16}/> Attributes & Details</h3>
                  <div className="db-input-group">
                    <label>Colors</label>
                    <input placeholder="e.g. Amber, Gold, Rose (CSV)" value={colorInput} onChange={e=>setColorInput(e.target.value)}/>
                  </div>
                  <div className="db-input-group">
                    <label>Sizes</label>
                    <input placeholder="e.g. 30ml, 50ml, 100ml (CSV)" value={sizeInput} onChange={e=>setSizeInput(e.target.value)}/>
                  </div>
                  <div className="db-input-group">
                    <label>Description</label>
                    <textarea placeholder="Tell your customer about its essence…" rows={4} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/>
                  </div>
                </div>

              </div>

              {/* Media Manager */}
              <div className="db-form-section" style={{ marginTop: '1.5rem' }}>
                <h3><ImageIcon size={16}/> Product Media</h3>
                <div className="db-media-manager">
                  
                  {/* Current Gallery */}
                  <div className="db-image-gallery">
                    {/* Existing */}
                    {editProduct?.images?.map(img => (
                      <div key={img.id} className={`db-gallery-item ${img.is_feature ? 'featured' : ''}`}>
                        <img src={img.image || img.image_url} alt="Product" />
                        <div className="db-img-actions">
                          {!img.is_feature && (
                            <button type="button" className="db-img-btn" onClick={() => setFeatureImage(img.id)} title="Set as Main">
                              <Star size={12}/>
                            </button>
                          )}
                          <button type="button" className="db-img-remove" onClick={() => removeExistingImage(img.id)}>
                            <Trash2 size={12}/>
                          </button>
                        </div>
                        {img.is_feature && <span className="db-img-badge">MAIN</span>}
                      </div>
                    ))}
                    {/* New Uploads */}
                    {newUploads.map((f, i) => (
                      <div key={i} className="db-gallery-item new">
                        <img src={URL.createObjectURL(f)} alt="Preview" />
                        <button type="button" className="db-img-remove" onClick={() => setNewUploads(prev => prev.filter((_, idx) => idx !== i))}><X size={12}/></button>
                      </div>
                    ))}
                    {/* New URLs */}
                    {remoteUrls.map((url, i) => (
                      <div key={i} className="db-gallery-item new">
                        <img src={url} alt="Web" onError={(e) => { e.target.src = 'https://placehold.co/100x100?text=Invalid+URL'; }} />
                        <button type="button" className="db-img-remove" onClick={() => setRemoteUrls(prev => prev.filter((_, idx) => idx !== i))}><X size={12}/></button>
                      </div>
                    ))}
                  </div>

                  {/* Add Controls */}
                  <div className="db-url-bar">
                    <input placeholder="Paste external image URL (web-file)..." value={urlInput} onChange={e => setUrlInput(e.target.value)} style={{flex: 1}}/>
                    <button type="button" className="db-refresh-btn" onClick={addUrlImage} style={{ padding: '0 20px' }}>
                      <Plus size={16}/> Add Web-File
                    </button>
                    <button type="button" className="premium-btn" onClick={()=>document.getElementById('extraImg').click()} style={{ padding: '0.75rem 1.25rem' }}>
                      <Upload size={16}/> Add Gallery Image
                    </button>
                  </div>
                  <input id="extraImg" type="file" hidden multiple accept="image/*" onChange={e => {
                    const files = Array.from(e.target.files || []);
                    setNewUploads(prev => [...prev, ...files]);
                  }}/>
                </div>
              </div>

              <button type="submit" className="premium-btn db-submit-btn" disabled={saving || isGenerating} style={{ marginTop: '2rem', width: '100%', justifyContent: 'center' }}>
                {saving ? (
                  <><RefreshCw size={18} className="db-spinner-icon"/> Saving...</>
                ) : (
                  <><Check size={18}/> {editProduct ? 'Update Product Details' : 'Publish to Catalogue'}</>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ── Catalogues ── */
const CataloguesTab = ({ categories, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editCategory, setEditCategory] = useState(null);
  const [form, setForm] = useState({ name: '', color_hex: '#6366f1', description: '', image_url: '' });
  const [selectedFile, setSelectedFile] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [saving, setSaving] = useState(false);

  const filtered = categories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id) => {
    if (!confirm('Delete this catalogue? This will NOT delete products inside it.')) return;
    try {
      await productAPI.deleteCategory(id);
      onRefresh();
    } catch {
      alert('Failed to delete catalogue.');
    }
  };

  const openAdd = () => {
    setEditCategory(null);
    setForm({ name: '', color_hex: '#6366f1', description: '', image_url: '' });
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  const openEdit = (c) => {
    setEditCategory(c);
    setForm({ 
      name: c.name, 
      color_hex: c.color_hex || '#6366f1', 
      description: c.description || '',
      image_url: c.image_url || ''
    });
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedFile(file);
    
    if (!form.description) {
      setIsGenerating(true);
      try {
        const fd = new FormData();
        fd.append('image', file);
        if (form.name) fd.append('name', form.name);
        const r = await productAPI.generateDescriptionFromImage(fd);
        setForm(p => ({ ...p, description: r.data?.description || p.description }));
      } catch (err) {
        console.error('AI generation failed.', err);
      } finally { setIsGenerating(false); }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('color_hex', form.color_hex);
      fd.append('description', form.description);
      if (form.image_url) fd.append('image_url', form.image_url);
      if (selectedFile) fd.append('image', selectedFile);

      if (editCategory) {
        await productAPI.updateCategory(editCategory.id, fd);
      } else {
        await productAPI.createCategory(fd);
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      const msg = err.response?.data ? JSON.stringify(err.response.data) : err.message;
      alert('Failed to save catalogue: ' + msg);
      console.error(err);
    } finally { setSaving(false); }
  };

  return (
    <div className="db-fade">
      <div className="db-tab-header">
        <h2>Catalogue Management</h2>
        <p>Organize products into categories and define site themes.</p>
      </div>
      <div className="db-toolbar">
        <div className="db-search">
          <Search size={16} />
          <input placeholder="Search catalogues…" value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <button className="premium-btn" onClick={openAdd}><Plus size={18}/> New Catalogue</button>
      </div>
      
      <div className="glass-card" style={{padding:'1rem', overflowX: 'auto'}}>
        <table className="db-table">
          <thead><tr><th>Catalogue</th><th>Slug</th><th>Color</th><th>Description</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(c=>(
              <tr key={c.id}>
                <td>
                  <div style={{display:'flex',alignItems:'center',gap:'0.75rem'}}>
                    <div className="db-thumb">
                      {c.image
                        ? <img src={typeof c.image === 'string' ? c.image : URL.createObjectURL(c.image)} alt={c.name}/>
                        : <ImageIcon size={16} style={{color:'#aaa'}}/>}
                    </div>
                    <div style={{fontWeight:600}}>{c.name}</div>
                  </div>
                </td>
                <td style={{color:'var(--text-muted)',fontSize:'0.85rem'}}>{c.slug}</td>
                <td>
                  <div style={{display:'flex',alignItems:'center',gap:8}}>
                    <div style={{width:20,height:20,borderRadius:4,background:c.color_hex||'#e5e7eb',border:'1px solid #e5e7eb'}}/>
                    <span style={{color:'var(--text-muted)',fontSize:'0.85rem'}}>{c.color_hex||'—'}</span>
                  </div>
                </td>
                <td style={{ maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  {c.description || '—'}
                </td>
                <td>
                  <div style={{display:'flex',gap:6}}>
                    <button className="db-icon-btn edit" onClick={()=>openEdit(c)}><Edit2 size={15}/></button>
                    <button className="db-icon-btn delete" onClick={()=>handleDelete(c.id)}><Trash2 size={15}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="db-overlay">
          <form onSubmit={handleSubmit} className="glass-card db-modal" style={{maxWidth:'600px'}}>
            <div className="db-modal-header">
              <h2>{editCategory ? 'Edit Catalogue' : 'Add New Catalogue'}</h2>
              <button type="button" className="db-close-btn" onClick={()=>setIsModalOpen(false)}><X size={20}/></button>
            </div>
            <div className="db-modal-body">
              <div className="db-form-grid" style={{gridTemplateColumns:'1fr'}}>
                <div className="db-form-section">
                  <h3><ShoppingBag size={16}/> Catalogue Identity</h3>
                  <div className="db-input-group">
                    <label>Catalogue Name</label>
                    <input required placeholder="e.g. Luxury Fragrances" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
                  </div>
                  <div className="db-input-group">
                    <label>Theme Color (Hex)</label>
                    <div style={{display:'flex', gap:10}}>
                      <input placeholder="#6366f1" value={form.color_hex} onChange={e=>setForm({...form,color_hex:e.target.value})} style={{flex:1}}/>
                      <input type="color" value={form.color_hex} onChange={e=>setForm({...form,color_hex:e.target.value})} style={{width:50, padding:2, height:44}} />
                    </div>
                  </div>
                  <div className="db-input-group">
                    <label>Description</label>
                    <textarea placeholder="Describe the soul of this collection…" rows={3} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/>
                  </div>
                </div>

                <div className="db-form-section">
                  <h3><ImageIcon size={16}/> Media & Links</h3>
                  <div className="db-input-group">
                    <label>Image URL (Web-File)</label>
                    <input placeholder="Paste an external image link…" value={form.image_url} onChange={e=>setForm({...form,image_url:e.target.value})}/>
                  </div>
                  <div className="db-dropzone" onClick={()=>document.getElementById('catImg').click()} style={{padding:'1rem', minHeight:'auto'}}>
                    <Upload size={20} style={{color:'var(--primary)'}}/>
                    <span style={{marginLeft:10, fontWeight:600}}>{selectedFile ? selectedFile.name : 'Upload Local Image'}</span>
                    <input id="catImg" type="file" hidden accept="image/*" onChange={handleFileSelect}/>
                  </div>
                  {isGenerating && (
                    <div style={{fontSize:'0.75rem', color:'var(--primary)', textAlign:'center', fontWeight:700}}>✨ AI generating description...</div>
                  )}
                </div>
              </div>

              <button type="submit" className="premium-btn db-submit-btn" disabled={saving || isGenerating} style={{marginTop:'1.5rem', width:'100%', justifyContent:'center'}}>
                {saving ? 'Saving…' : editCategory ? 'Update Catalogue' : 'Create Catalogue'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ── Orders ── */
const OrdersTab = ({ orders, onRefresh }) => {
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState(null);

  const handleStatus = async (id, newStatus, trackingData = {}) => {
    setUpdating(id);
    try { await orderAPI.updateOrderStatus(id, newStatus, trackingData); onRefresh(); }
    catch { alert('Failed to update status.'); }
    finally { setUpdating(null); }
  };

  const STATUSES = ['ALL','PENDING','PAID','SHIPPED','DELIVERED','CANCELLED'];
  const next = { PENDING:'PAID', PAID:'SHIPPED', SHIPPED:'DELIVERED' };

  const filtered = orders.filter(o =>
    (filterStatus === 'ALL' || o.status === filterStatus) &&
    (String(o.id).includes(search) || (o.customer_name||'').toLowerCase().includes(search.toLowerCase()) || (o.customer_email||'').toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="db-fade">
      <div className="db-tab-header">
        <h2>Order Processing</h2>
        <p>Monitor sales, update shipping status, and manage refunds.</p>
      </div>
      <div className="db-toolbar">
        <div className="db-search">
          <Search size={16}/>
          <input placeholder="Search by ID, customer…" value={search} onChange={e=>setSearch(e.target.value)}/>
        </div>
        <div className="db-status-filters">
          {STATUSES.map(s=>(
            <button key={s} className={`db-filter-btn${filterStatus===s?' active':''}`} onClick={()=>setFilterStatus(s)}>{s}</button>
          ))}
        </div>
      </div>
      <div className="glass-card" style={{padding:'1rem',overflowX:'auto'}}>
        <table className="db-table">
          <thead><tr><th>Order</th><th>Customer</th><th>Amount</th><th>Items</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
          <tbody>
            {filtered.map(o=>(
              <tr key={o.id} style={{cursor:'pointer'}} onClick={() => setUpdating(o)}>
                <td style={{fontWeight:700}}>#{o.id}</td>
                <td>
                  <div style={{lineHeight:1.4}}>
                    <div style={{fontWeight:600}}>{o.customer_name||'—'}</div>
                    <div style={{fontSize:'0.78rem',color:'var(--text-muted)'}}>{o.customer_email}</div>
                  </div>
                </td>
                <td style={{fontWeight:700}}>R{parseFloat(o.total_amount).toFixed(2)}</td>
                <td>{o.items?.length||0} item{o.items?.length!==1?'s':''}</td>
                <td><Badge status={o.status}/></td>
                <td style={{fontSize:'0.82rem',color:'var(--text-muted)'}}>{new Date(o.created_at).toLocaleDateString()}</td>
                <td onClick={e => e.stopPropagation()}>
                  <div style={{display:'flex', gap:6}}>
                    <button className="db-icon-btn edit" onClick={() => setUpdating(o)} title="Inspect"><Eye size={14}/></button>
                    {next[o.status] && (
                      <button className="db-advance-btn" onClick={()=>handleStatus(o.id, next[o.status])}>→ {next[o.status]}</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length===0 && <div style={{textAlign:'center',padding:'3rem',color:'var(--text-muted)'}}>No orders found.</div>}
      </div>

      {updating && typeof updating === 'object' && (
        <div className="db-overlay">
          <div className="glass-card db-modal" style={{maxWidth:'700px'}}>
            <div className="db-modal-header">
              <h2>Order Inspector #{updating.id}</h2>
              <button type="button" className="db-close-btn" onClick={()=>setUpdating(null)}><X size={20}/></button>
            </div>
            <div className="db-modal-body">
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'1.5rem', marginBottom:'1.5rem'}}>
                <div className="db-form-section">
                  <h3><Users size={16}/> Customer</h3>
                  <p style={{margin:0, fontWeight:600}}>{updating.customer_name}</p>
                  <p style={{margin:0, fontSize:'0.9rem', color:'var(--text-muted)'}}>{updating.customer_email}</p>
                  <p style={{margin:'10px 0 0', fontSize:'0.85rem'}}><strong>Shipping:</strong> {updating.shipping_address || 'Collection/Standard'}</p>
                </div>
                <div className="db-form-section">
                  <h3><LayoutDashboard size={16}/> Summary</h3>
                  <div style={{display:'flex', justifyContent:'space-between'}}><span>Status:</span> <Badge status={updating.status}/></div>
                  <div style={{display:'flex', justifyContent:'space-between', marginTop:8}}><span>Date:</span> <span>{new Date(updating.created_at).toLocaleString()}</span></div>
                  <div style={{display:'flex', justifyContent:'space-between', marginTop:8, fontSize:'1.1rem', fontWeight:700}}><span>Total:</span> <span style={{color:'var(--primary)'}}>R{parseFloat(updating.total_amount).toFixed(2)}</span></div>
                </div>

                <div className="db-form-section" style={{background:'var(--primary)08', border:'1px solid var(--primary)33'}}>
                  <h3><Truck size={16}/> Logistics & Tracking</h3>
                  <div className="db-input-group">
                    <label>Courier Name</label>
                    <input 
                      value={updating.courier_name || ''} 
                      onChange={e => setUpdating({...updating, courier_name: e.target.value})}
                      placeholder="e.g. The Courier Guy"
                    />
                  </div>
                  <div className="db-input-group">
                    <label>Tracking Number</label>
                    <input 
                      value={updating.tracking_number || ''} 
                      onChange={e => setUpdating({...updating, tracking_number: e.target.value})}
                      placeholder="e.g. SS123456789ZA"
                    />
                  </div>
                </div>
              </div>

              <div className="db-form-section">
                <h3><ShoppingBag size={16}/> Item Breakdown</h3>
                <div style={{maxHeight:'200px', overflowY:'auto'}}>
                  <table className="db-table" style={{fontSize:'0.85rem'}}>
                    <thead><tr><th>Item</th><th>Qty</th><th>Price</th></tr></thead>
                    <tbody>
                      {(updating.items || []).map((item, idx) => (
                        <tr key={idx}>
                          <td>{item.product_name || 'Legacy Product'}</td>
                          <td>{item.quantity}</td>
                          <td>R{parseFloat(item.price || 0).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{display:'flex', gap:10, marginTop:'1.5rem'}}>
                 {next[updating.status] && (
                   <button className="premium-btn" style={{flex:1}} onClick={() => { 
                     handleStatus(updating.id, next[updating.status], {
                       tracking_number: updating.tracking_number,
                       courier_name: updating.courier_name
                     }); 
                     setUpdating(null); 
                   }}>
                     Mark as {next[updating.status]}
                   </button>
                 )}
                 {updating.status !== 'CANCELLED' && (
                   <button className="db-cancel-btn" style={{padding:'0 20px'}} onClick={() => { handleStatus(updating.id, 'CANCELLED'); setUpdating(null); }}>
                     Cancel Order
                   </button>
                 )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Customers ── */
const CustomersTab = ({ users, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [adjustId, setAdjustId] = useState(null);
  const [delta, setDelta] = useState('');
  const [reason, setReason] = useState('');

  const handleAdjust = async (id) => {
    const d = parseInt(delta);
    if (!d) return;
    try {
      await adminAPI.adjustPoints(id, d, reason || 'Admin adjustment');
      setAdjustId(null); setDelta(''); setReason('');
      onRefresh();
    } catch { alert('Failed to adjust points.'); }
  };

  const handleToggleStaff = async (id) => {
    if (!confirm('Toggle staff status for this user?')) return;
    try { await adminAPI.toggleStaff(id); onRefresh(); }
    catch { alert('Failed.'); }
  };

  const filtered = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="db-fade">
      <div className="db-tab-header">
        <h2>Customer Relations</h2>
        <p>View user activity and manage loyalty reward points.</p>
      </div>
      <div className="db-toolbar">
        <div className="db-search">
          <Search size={16}/>
          <input placeholder="Search customers…" value={search} onChange={e=>setSearch(e.target.value)}/>
        </div>
        <div style={{color:'var(--text-muted)',fontSize:'0.9rem'}}>{filtered.length} customer{filtered.length!==1?'s':''}</div>
      </div>
      <div className="glass-card" style={{padding:'1rem',overflowX:'auto'}}>
        <table className="db-table">
          <thead><tr><th>Customer</th><th>Email</th><th>Role</th><th>Orders</th><th>Loyalty Pts</th><th>Joined</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(u=>(
              <React.Fragment key={u.id}>
                <tr>
                  <td>
                    <div style={{display:'flex',alignItems:'center',gap:10}}>
                      <div className="db-avatar">{(u.username[0]||'?').toUpperCase()}</div>
                      <div>
                        <div style={{fontWeight:700}}>{u.username}</div>
                        {u.first_name && <div style={{fontSize:'0.8rem',color:'var(--text-muted)'}}>{u.first_name} {u.last_name}</div>}
                      </div>
                    </div>
                  </td>
                  <td style={{fontSize:'0.85rem'}}>{u.email}</td>
                  <td>
                    <span style={{
                      padding:'2px 10px',borderRadius:9999,fontSize:'0.75rem',fontWeight:700,
                      background: u.is_staff ? '#ede9fe' : '#f0fdf4',
                      color: u.is_staff ? '#7c3aed' : '#16a34a'
                    }}>{u.is_staff ? 'STAFF':'CUSTOMER'}</span>
                  </td>
                  <td style={{fontWeight:700}}>{u.orders_count||0}</td>
                  <td>
                    <span style={{fontWeight:700,color:'var(--primary)'}}>{u.points}</span>
                    <button className="db-pts-btn" onClick={()=> { setAdjustId(u.id); setDelta(''); setReason(''); }}>
                      <Edit2 size={11}/>
                    </button>
                  </td>
                  <td style={{fontSize:'0.82rem',color:'var(--text-muted)'}}>{u.date_joined ? new Date(u.date_joined).toLocaleDateString() : '—'}</td>
                  <td>
                    <button className="db-icon-btn edit" onClick={()=>handleToggleStaff(u.id)} title="Toggle staff">
                      <Star size={14}/>
                    </button>
                  </td>
                </tr>
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {adjustId && (
        <div className="db-overlay">
          <div className="glass-card db-modal" style={{maxWidth:'400px'}}>
            <div className="db-modal-header">
              <h2>Adjust Loyalty Points</h2>
              <button type="button" className="db-close-btn" onClick={()=>setAdjustId(null)}><X size={20}/></button>
            </div>
            <div className="db-modal-body">
              <p style={{fontSize:'0.9rem', color:'var(--text-muted)', marginBottom:'1.5rem'}}>
                Adjusting points for <strong>{users.find(u=>u.id===adjustId)?.username}</strong>.
              </p>
              <div className="db-input-group" style={{marginBottom:'1rem'}}>
                <label>Amount (e.g. 50 or -50)</label>
                <input type="number" placeholder="50" value={delta} onChange={e=>setDelta(e.target.value)}/>
              </div>
              <div className="db-input-group" style={{marginBottom:'1.5rem'}}>
                <label>Reason for adjustment</label>
                <input placeholder="Manual bonus, refund etc." value={reason} onChange={e=>setReason(e.target.value)}/>
              </div>
              <button className="premium-btn" style={{width:'100%', justifyContent:'center'}} onClick={()=>handleAdjust(adjustId)}>
                Apply Points
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Analytics BI Suite ── */
const AnalyticsTab = ({ data }) => {
  const { traffic = [], top_pages = [], recent_activity = [], stats = {} } = data;

  const downloadCSV = (rows, filename) => {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const csvContent = [
      headers.join(','),
      ...rows.map(row => headers.map(h => `"${row[h] || ''}"`).join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    link.click();
  };

  // Simple SVG Line Chart for Traffic (visits)
  const renderChart = () => {
    if (!traffic.length) return <div className="db-chart-empty">No traffic data yet</div>;
    const sorted = [...traffic].sort((a,b) => new Date(a.day) - new Date(b.day));
    const max = Math.max(...sorted.map(d => d.visits), 1);
    const width = 800;
    const height = 200;
    const padding = 40;
    
    const points = sorted.map((d, i) => {
      const x = padding + (i * ((width - padding * 2) / (sorted.length - 1 || 1)));
      const y = height - padding - (d.visits / max * (height - padding * 2));
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`M ${padding},${height - padding} L ${points} L ${width - padding},${height - padding} Z`} fill="url(#lineGrad)" />
        <polyline points={points} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {sorted.map((d, i) => {
           const x = padding + (i * ((width - padding * 2) / (sorted.length - 1 || 1)));
           const y = height - padding - (d.visits / max * (height - padding * 2));
           return (
             <g key={i}>
                <circle cx={x} cy={y} r="4" fill="#fff" stroke="var(--primary)" strokeWidth="2" />
                {i % Math.ceil(sorted.length/10) === 0 && (
                   <text x={x} y={height - 10} fontSize="10" textAnchor="middle" fill="var(--text-muted)">
                     {new Date(d.day).toLocaleDateString(undefined, {month:'short', day:'numeric'})}
                   </text>
                )}
             </g>
           );
        })}
      </svg>
    );
  };

  return (
    <div className="db-fade">
      <div className="db-tab-header">
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-end'}}>
          <div>
            <h2>Business Intelligence</h2>
            <p>Real-time insights into how clients visit and interact with your brand.</p>
          </div>
          <button className="db-action-btn store" onClick={() => downloadCSV(traffic, 'traffic_report.csv')}>
            <Download size={14}/> Export CSV
          </button>
        </div>
      </div>

      <div className="db-stats-grid" style={{marginBottom:'1.5rem'}}>
        <div className="glass-card db-stat-card">
          <div className="db-stat-icon" style={{background:'#e0f2fe', color:'#0ea5e9'}}><TrendingUp size={22}/></div>
          <div className="db-stat-label">Today's Visits</div>
          <div className="db-stat-value">{stats.today_visits || 0}</div>
        </div>
        <div className="glass-card db-stat-card">
          <div className="db-stat-icon" style={{background:'#fef3c7', color:'#d97706'}}><Users size={22}/></div>
          <div className="db-stat-label">Unique Visitors</div>
          <div className="db-stat-value">{stats.unique_visitors_total || 0}</div>
        </div>
        <div className="glass-card db-stat-card">
          <div className="db-stat-icon" style={{background:'#dcfce7', color:'#16a34a'}}><PieChart size={22}/></div>
          <div className="db-stat-label">Bounce Rate (Est)</div>
          <div className="db-stat-value">24%</div>
        </div>
        <div className="glass-card db-stat-card">
          <div className="db-stat-icon" style={{background:'#ede9fe', color:'#7c3aed'}}><MousePointer2 size={22}/></div>
          <div className="db-stat-label">Avg. Session</div>
          <div className="db-stat-value">4.2m</div>
        </div>
      </div>

      <div className="db-overview-layout">
        <div className="db-overview-main">
          <div className="glass-card db-chart-card">
            <h3 style={{fontSize:'0.95rem', marginBottom:'1.5rem', display:'flex', alignItems:'center', gap:8}}>
              <TrendingUp size={16} color="var(--primary)"/> Visitor Traffic (30 Days)
            </h3>
            <div style={{height:'220px', padding:'0 10px'}}>
              {renderChart()}
            </div>
          </div>

          <div className="glass-card" style={{padding:'1.5rem'}}>
            <h3 style={{fontSize:'0.95rem', marginBottom:'1.25rem'}}>Popular Destination Pages</h3>
            <table className="db-table">
              <thead><tr><th>Page Path</th><th>Views</th><th>Engagement</th></tr></thead>
              <tbody>
                {top_pages.map((p, i) => (
                  <tr key={i}>
                    <td style={{fontFamily:'monospace', fontSize:'0.85rem'}}>{p.path}</td>
                    <td style={{fontWeight:700}}>{p.count}</td>
                    <td>
                      <div style={{width:'100%', height:'6px', background:'var(--border)', borderRadius:'3px', overflow:'hidden'}}>
                        <div style={{width:`${(p.count / top_pages[0].count) * 100}%`, height:'100%', background:'var(--primary)'}} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="db-overview-side">
          {/* Newsletter Broadcaster */}
          <div className="glass-card" style={{padding:'1.5rem', marginBottom:'1.5rem', border:'1px solid var(--primary)33'}}>
            <h3 style={{fontSize:'0.95rem', marginBottom:'1rem', display:'flex', alignItems:'center', gap:8}}>
              <Send size={16} color="var(--primary)"/> Newsletter Broadcast
            </h3>
            <div className="db-input-group">
              <input id="newsSub" placeholder="Subject line..." style={{fontSize:'0.82rem'}} />
            </div>
            <textarea id="newsMsg" placeholder="Type your message to all subscribers..." rows={4} style={{width:'100%', fontSize:'0.82rem', padding:10, borderRadius:8, border:'1px solid var(--border)', marginBottom:10}} />
            <button className="premium-btn" style={{width:'100%', fontSize:'0.85rem'}} onClick={async () => {
              const s = document.getElementById('newsSub').value;
              const m = document.getElementById('newsMsg').value;
              if(!s || !m) return alert('Subject and message required.');
              try {
                await (await import('../services/api')).adminAPI.broadcastNewsletter(s, m);
                alert('Broadcast initiated!');
                document.getElementById('newsSub').value = '';
                document.getElementById('newsMsg').value = '';
              } catch { alert('Failed to broadcast.'); }
            }}>Send to All Subscribers</button>
          </div>

          <div className="glass-card" style={{padding:'1.5rem'}}>
            <h3 style={{fontSize:'0.95rem', marginBottom:'1rem'}}>Client Visitation Log</h3>
            <div className="activity-list" style={{maxHeight:'500px', overflowY:'auto'}}>
              {recent_activity.map((a, i) => (
                <div key={i} className="activity-item">
                  <div className={`activity-dot ${i<3?'alarm':''}`} style={{color:'var(--primary)'}} />
                  <div className="activity-text">
                    <p><strong>{a.session_id.slice(-6)}</strong> visited <code>{a.path}</code></p>
                    <span>{new Date(a.timestamp).toLocaleTimeString()} • {a.ip_address || 'Encrypted IP'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Settings ── */
const SettingsTab = ({ settings: init, onRefresh }) => {
  const [form, setForm] = useState({
    site_name:'', tagline:'', vat_rate:'', theme:'light',
    contact_address:'', contact_phone_cell:'', contact_phone_tel:'', contact_email:''
  });
  const [bgFile, setBgFile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(()=>{
    if (init) setForm({
      site_name:         init.site_name || '',
      tagline:           init.tagline || '',
      vat_rate:          init.vat_rate || '15',
      theme:             init.theme || 'light',
      contact_address:   init.contact_address || '',
      contact_phone_cell:init.contact_phone_cell || '',
      contact_phone_tel: init.contact_phone_tel || '',
      contact_email:     init.contact_email || '',
      about_text:        init.about_text || '',
      privacy_text:      init.privacy_text || '',
      refunds_text:      init.refunds_text || '',
      shipping_text:     init.shipping_text || '',
      terms_text:        init.terms_text || '',
      disclaimer_text:   init.disclaimer_text || '',
    });
  }, [init]);

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v])=>fd.append(k,v));
      if (bgFile) fd.append('hero_background', bgFile);
      await productAPI.updateSiteSettings(fd);
      setBgFile(null);
      
      if (form.theme === 'dark' || form.theme === 'light') {
        document.documentElement.setAttribute('data-theme', form.theme);
        localStorage.setItem('theme', form.theme);
      }
      
      onRefresh();
      alert('Settings saved!');
    } catch { alert('Failed to save settings. Must be staff/admin.'); }
    finally { setSaving(false); }
  };

  const f = (k,v) => setForm(p=>({...p,[k]:v}));

  return (
    <div className="db-fade">
      <form onSubmit={handleSave} className="db-form-grid" style={{alignItems:'start'}}>
        
        <div style={{display:'flex', flexDirection:'column', gap:'1.5rem'}}>
          {/* Site Identity */}
          <div className="db-form-section">
            <h3><Store size={16}/> Site Identity</h3>
            <div className="db-input-group">
              <label>Site Name</label>
              <input value={form.site_name} onChange={e=>f('site_name',e.target.value)} placeholder="Scent & Soul"/>
            </div>
            <div className="db-input-group">
              <label>Tagline</label>
              <input value={form.tagline} onChange={e=>f('tagline',e.target.value)} placeholder="Elevate Your Life..."/>
            </div>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem'}}>
              <div className="db-input-group">
                <label>VAT Rate (%)</label>
                <input type="number" value={form.vat_rate} onChange={e=>f('vat_rate',e.target.value)}/>
              </div>
              <div className="db-input-group">
                <label>Current Theme</label>
                <select value={form.theme} onChange={e=>f('theme',e.target.value)}>
                  <option value="light">☀️ Light</option>
                  <option value="dark">🌙 Dark</option>
                </select>
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div className="db-form-section">
            <h3><AlertCircle size={16}/> Contact Information</h3>
            <div className="db-input-group">
              <label>Business Address</label>
              <textarea value={form.contact_address} onChange={e=>f('contact_address',e.target.value)} rows={2} placeholder="123 Fragrance Lane..."/>
            </div>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem'}}>
              <div className="db-input-group">
                <label>Cell Number</label>
                <input value={form.contact_phone_cell} onChange={e=>f('contact_phone_cell',e.target.value)}/>
              </div>
              <div className="db-input-group">
                <label>Telephone</label>
                <input value={form.contact_phone_tel} onChange={e=>f('contact_phone_tel',e.target.value)}/>
              </div>
            </div>
            <div className="db-input-group">
              <label>Public Email Address</label>
              <input type="email" value={form.contact_email} onChange={e=>f('contact_email',e.target.value)}/>
            </div>
          </div>

          {/* CMS Content Management */}
          <div className="db-form-section" style={{ borderLeft:'4px solid var(--primary)', background:'var(--primary)05' }}>
            <h3 style={{display:'flex', alignItems:'center', gap:8}}><RefreshCw size={16}/> Professional Content (CMS)</h3>
            <p style={{fontSize:'0.82rem', color:'var(--text-muted)', marginBottom:'1rem'}}>Manage identity and legal narrative.</p>
            <div className="db-input-group"><label>About Us Story</label><textarea value={form.about_text} onChange={e=>f('about_text',e.target.value)} rows={3}/></div>
            <div className="db-input-group"><label>Privacy Policy (POPIA)</label><textarea value={form.privacy_text} onChange={e=>f('privacy_text',e.target.value)} rows={2}/></div>
            <div className="db-input-group"><label>Refunds Policy</label><textarea value={form.refunds_text} onChange={e=>f('refunds_text',e.target.value)} rows={2}/></div>
            <div className="db-input-group"><label>Shipping Information</label><textarea value={form.shipping_text} onChange={e=>f('shipping_text',e.target.value)} rows={2}/></div>
            <div className="db-input-group"><label>Terms of Service</label><textarea value={form.terms_text} onChange={e=>f('terms_text',e.target.value)} rows={2}/></div>
            <div className="db-input-group"><label>Website Disclaimer</label><textarea value={form.disclaimer_text} onChange={e=>f('disclaimer_text',e.target.value)} rows={2}/></div>
          </div>
        </div>

        <div style={{display:'flex', flexDirection:'column', gap:'1.5rem'}}>
          {/* Hero Background */}
          <div className="db-form-section">
            <h3><ImageIcon size={16}/> Global Hero Image</h3>
            <div style={{display:'flex',flexDirection:'column',gap:'1rem'}}>
              <div style={{aspectRatio:'16/9',borderRadius:12,overflow:'hidden',border:'1px solid var(--border)',background:'#f8fafc',display:'flex',alignItems:'center',justifyContent:'center'}}>
                {init?.hero_background
                  ? <img src={init.hero_background} alt="Hero bg" style={{width:'100%',height:'100%',objectFit:'cover'}}/>
                  : <ImageIcon size={28} style={{color:'var(--text-muted)'}}/>}
              </div>
              <div className="db-dropzone" style={{padding:'0.75rem', minHeight:'auto'}} onClick={()=>document.getElementById('bgImg').click()}>
                <Upload size={18} style={{color:'var(--primary)'}}/>
                <span style={{marginLeft:8,fontWeight:600, fontSize:'0.85rem'}}>{bgFile ? bgFile.name : 'Update Hero Background'}</span>
                <input id="bgImg" type="file" hidden accept="image/*" onChange={e=>setBgFile(e.target.files?.[0]||null)}/>
              </div>
            </div>
          </div>

          <button type="submit" className="premium-btn db-submit-btn" disabled={saving} style={{height: 60, fontSize: '1rem'}}>
            {saving ? <><RefreshCw size={20} className="db-spinner-icon"/> Saving...</> : <><Check size={20}/> Save Changes</>}
          </button>

          <div className="glass-card" style={{padding:'1rem', fontSize:'0.8rem', color:'var(--text-muted)'}}>
            <p style={{margin:0}}><strong>Note:</strong> Site identity changes affect the global store branding immediately after saving.</p>
          </div>
        </div>
      </form>
    </div>
  );
};

/* ═══════ MAIN DASHBOARD ═══════ */
const NAV = [
  { name:'Overview',   icon:<LayoutDashboard size={20}/> },
  { name:'Analytics',  icon:<TrendingUp size={20}/> },
  { name:'Products',   icon:<Package size={20}/> },
  { name:'Catalogues', icon:<ShoppingBag size={20}/> },
  { name:'Orders',     icon:<ShoppingBag size={20}/> },
  { name:'Customers',  icon:<Users size={20}/> },
  { name:'Settings',   icon:<Settings size={20}/> },
];

const Dashboard = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [tab, setTab]             = useState(searchParams.get('tab') || 'Overview');
  const [products, setProducts]   = useState([]);
  
  if (!user) return null;
  const [categories, setCategories] = useState([]);
  const [colors, setColors]       = useState([]);
  const [sizes, setSizes]         = useState([]);
  const [orders, setOrders]       = useState([]);
  const [users, setUsers]         = useState([]);
  const [stats, setStats]         = useState({});
  const [analytics, setAnalytics] = useState({ traffic: [], top_pages: [], recent_activity: [], stats: {} });
  const [siteSettings, setSiteSettings] = useState(null);
  const [loading, setLoading]     = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [prodR, catR, colR, szR, ordR] = await Promise.all([
        productAPI.getProducts(),
        productAPI.getCategories(),
        productAPI.getColors(),
        productAPI.getSizes(),
        orderAPI.getOrders(),
      ]);
      const prodList = Array.isArray(prodR.data.results || prodR.data) ? (prodR.data.results || prodR.data) : [];
      const ordList  = Array.isArray(ordR.data.results  || ordR.data) ? (ordR.data.results  || ordR.data) : [];
      setProducts(prodList);
      setCategories(Array.isArray(catR.data.results || catR.data) ? (catR.data.results || catR.data) : []);
      setColors(Array.isArray(colR.data.results || colR.data) ? (colR.data.results || colR.data) : []);
      setSizes(Array.isArray(szR.data.results || szR.data) ? (szR.data.results || szR.data) : []);
      setOrders(ordList);

      // site settings
      productAPI.getSiteSettings().then(r=>setSiteSettings(r.data)).catch(()=>{});

      // admin users
      adminAPI.getUsers().then(r=>setUsers(r.data.results||r.data)).catch(()=>{});

      // analytics BI
      import('../services/api').then(m => {
        m.analyticsAPI.getSummary().then(r => setAnalytics(r.data)).catch(() => {});
      });

      // compute stats
      const revenue = ordList
        .filter(o=>o.status!=='CANCELLED')
        .reduce((s,o)=>s+parseFloat(o.total_amount||0),0);
      const lowStock = prodList.filter(p => p.stock < 10);
      setStats({ products: prodList.length, orders: ordList.length, revenue, lowStock });
    } catch(err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  const mainRef = useRef(null);

  useEffect(()=>{ fetchAll(); }, [fetchAll]);

  // update customers count when users loads
  useEffect(()=>{ setStats(s=>({...s, customers: users.length})); }, [users]);

  // Scroll to top when tab changes
  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
    // Update search params when tab changes
    setSearchParams(prev => {
      prev.set('tab', tab);
      return prev;
    }, { replace: true });
  }, [tab, setSearchParams]);

  const editId = searchParams.get('edit');
  const action = searchParams.get('action');

  useEffect(() => {
    if (action === 'new') {
      setTab('Products');
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('open-add-product'));
      }, 200);
      // Clear action to avoid re-opening
      setSearchParams(prev => {
        prev.delete('action');
        return prev;
      }, { replace: true });
    }
  }, [action, setSearchParams]);

  useEffect(() => {
    if (editId && products.length > 0) {
      const p = products.find(x => String(x.id) === String(editId));
      if (p) {
        setTab('Products');
        // Let the ProductsTab know it should edit this product
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('open-edit-product', { detail: p }));
        }, 200);
      }
    }
  }, [editId, products]);

  return (
    <div className="db-layout">
      {/* ── Sidebar ── */}
      <aside className="db-sidebar">
        <div className="db-brand">
          <img src={logo} alt="S&S" style={{ height: '32px', width: 'auto' }} />
          <span>SOUL ADMIN</span>
        </div>
        <nav className="db-nav">
          {NAV.map(item=>(
            <button
              key={item.name}
              className={`db-nav-item${tab===item.name?' active':''}`}
              onClick={()=>setTab(item.name)}
            >
              {item.icon} <span>{item.name}</span>
            </button>
          ))}
        </nav>
        <div className="db-sidebar-footer">
          <button className="db-refresh-btn" onClick={fetchAll}><RefreshCw size={14}/> Refresh</button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="db-main" ref={mainRef}>
        <DashHeader siteSettings={siteSettings} onNewProduct={() => {
          setTab('Products');
          // Brief delay to ensure ProductsTab is mounted before dispatching event
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent('open-add-product'));
          }, 100);
        }} />

        {loading && <div className="db-loading"><div className="db-spinner"/></div>}

        {!loading && (
          <>
            {tab === 'Overview'   && <OverviewTab stats={{...stats, ...analytics.stats}} orders={orders}/>}
            {tab === 'Analytics'  && <AnalyticsTab data={analytics}/>}
            {tab === 'Products'   && <ProductsTab products={products} categories={categories} colors={colors} sizes={sizes} onRefresh={fetchAll}/>}
            {tab === 'Catalogues' && <CataloguesTab categories={categories} onRefresh={fetchAll}/>}
            {tab === 'Orders'     && <OrdersTab orders={orders} onRefresh={fetchAll}/>}
            {tab === 'Customers'  && <CustomersTab users={users} onRefresh={fetchAll}/>}
            {tab === 'Settings'   && <SettingsTab settings={siteSettings} onRefresh={fetchAll}/>}
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
