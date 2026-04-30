import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { productAPI } from '../services/api';

const UniversalInfoPage = () => {
  const location = useLocation();
  const [content, setContent] = useState('Loading...');
  const [title, setTitle] = useState('INFORMATION');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await productAPI.getSiteSettings();
        const settings = response.data;
        const path = location.pathname.toLowerCase();
        
        let targetText = 'Information not found.';
        let targetTitle = 'INFORMATION';

        if (path.includes('about')) {
          targetText = settings.about_text;
          targetTitle = 'ABOUT US';
        } else if (path.includes('privacy')) {
          targetText = settings.privacy_text;
          targetTitle = 'PRIVACY POLICY';
        } else if (path.includes('refunds')) {
          targetText = settings.refunds_text;
          targetTitle = 'REFUND POLICY';
        } else if (path.includes('shipping')) {
          targetText = settings.shipping_text;
          targetTitle = 'SHIPPING POLICY';
        } else if (path.includes('terms')) {
          targetText = settings.terms_text;
          targetTitle = 'TERMS OF SERVICE';
        } else if (path.includes('disclaimer')) {
          targetText = settings.disclaimer_text;
          targetTitle = 'DISCLAIMER';
        } else if (path.includes('store/bassonia')) {
          targetText = settings.bassonia_store_info;
          targetTitle = 'BASSIONIA STORE';
        }

        setContent(targetText);
        setTitle(targetTitle);
      } catch (error) {
        setContent('Error loading information. Please check back later.');
      }
    };

    fetchSettings();
  }, [location.pathname]);

  return (
    <div className="info-page db-fade" style={{ padding: '4rem 2rem', maxWidth: '800px', margin: '0 auto' }}>
      <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ letterSpacing: '4px', textTransform: 'uppercase' }}>{title}</h1>
      </header>
      <div className="glass-card" style={{ padding: '3rem' }}>
        <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8', fontSize: '1.1rem', color: 'var(--text)' }}>
          {content}
        </div>
      </div>
    </div>
  );
};

export default UniversalInfoPage;
