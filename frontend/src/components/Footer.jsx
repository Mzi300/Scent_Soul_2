import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Facebook, Instagram, Twitter, Mail, MapPin, Phone, 
  Send, ExternalLink, ChevronRight, ShoppingBag, Info, User
} from 'lucide-react';
import logo from '../assets/logo.png';
import NewsletterForm from './NewsletterForm';
import './Footer.css';

const Footer = ({ siteSettings }) => {

  return (
    <footer className="main-footer" style={{ background: 'var(--card)' }}>
      <div className="footer-container">
        {/* Branding Logo Section */}
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <img 
            src={logo} 
            alt="Scent & Soul" 
            style={{ height: '100px', width: 'auto', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))' }} 
            onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement.innerHTML = '<h2 style="letter-spacing: 4px; color: var(--primary)">SCENT & SOUL</h2>'; }}
          />
        </div>

        {/* Unified Newsletter Section */}
        <NewsletterForm variant="footer" />

        <div className="footer-grid">
          {/* Column 1: Shop */}
          <div className="footer-col">
            <h4><ShoppingBag size={18} /> Shop</h4>
            <ul>
              <li><Link to="/products">All products</Link></li>
              <li><Link to="/products?filter=brands">All Brands</Link></li>
              <li><Link to="/products?search=true">Search</Link></li>
            </ul>
          </div>

          {/* Column 2: Support/Account */}
          <div className="footer-col">
            <h4><User size={18} /> Personal</h4>
            <ul>
              <li><Link to="/profile">Account Login</Link></li>
              <li><Link to="/profile?tab=Wishlist">Wish list</Link></li>
              <li><Link to="/profile?tab=Orders">My Orders</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          {/* Column 3: Information */}
          <div className="footer-col">
            <h4><Info size={18} /> Information</h4>
            <ul>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/privacy">Privacy Policy</Link></li>
              <li><Link to="/refunds">Refund Policy</Link></li>
              <li><Link to="/shipping">Shipping Policy</Link></li>
              <li><Link to="/terms">Terms of Service</Link></li>
              <li><Link to="/disclaimer">Disclaimer</Link></li>
            </ul>
          </div>

          {/* Column 4: Custom Services */}
          <div className="footer-col">
            <h4><ExternalLink size={18} /> Services</h4>
            <ul>
              <li><Link to="/request-fragrance">Request a Fragrance</Link></li>
              <li><Link to="/faq">Fragrance FAQ</Link></li>
              <li><Link to="/store/bassonia">Scentimental Bassonia Store</Link></li>
            </ul>
          </div>
        </div>

        {/* Contact/Map Highlight - Always visible with defaults */}
        <div className="footer-contact-bar">
          <div className="contact-item">
            <MapPin size={18} />
            <a 
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteSettings?.contact_address || '104 Boswell Avenue Mondeor')}`} 
              target="_blank" 
              rel="noreferrer" 
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              {siteSettings?.contact_address || '104 Boswell Avenue Mondeor'}
            </a>
          </div>
          <div className="contact-item">
            <Mail size={18} />
            <a href={`mailto:${siteSettings?.contact_email || 'hello@scentsoul.co.za'}`} style={{ color: 'inherit', textDecoration: 'none' }}>
              {siteSettings?.contact_email || 'hello@scentsoul.co.za'}
            </a>
          </div>
          <div className="contact-item">
            <Phone size={18} />
            <a href={`tel:${siteSettings?.contact_phone_cell || siteSettings?.contact_phone_tel || '+27794469097'}`} style={{ color: 'inherit', textDecoration: 'none' }}>
              {siteSettings?.contact_phone_cell || siteSettings?.contact_phone_tel || '+27794469097'}
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="social-links">
            <a href="https://facebook.com" target="_blank" rel="noreferrer"><Facebook size={20} /></a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer"><Instagram size={20} /></a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer"><Twitter size={20} /></a>
          </div>
          <p className="copyright">&copy; {new Date().getFullYear()} Scent & Soul. Premium E-Commerce Platform.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
