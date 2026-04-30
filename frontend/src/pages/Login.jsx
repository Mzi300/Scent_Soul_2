import React, { useState } from 'react';
import { useAuth } from '../store/AuthContext';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';

const Login = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '', email: '' });
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isRegister) {
        await authAPI.register({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          password2: formData.password,
        });
        alert('Registration successful! Please login.');
        setIsRegister(false);
      } else {
        const u = await login({ username: formData.username, password: formData.password });
        finishLogin(u);
      }
    } catch (err) {
      const detail = err.response?.data;
      const msg = detail 
        ? Object.values(detail).flat().join(' ') 
        : 'Authentication failed. Check your credentials.';
      alert(msg);
    }
  };

  const finishLogin = (u) => {
    const role = String(u?.role || '').toUpperCase();
    const isAdmin = u?.is_staff || role === 'ADMIN' || role === 'STAFF';
    navigate(isAdmin ? '/dashboard' : '/');
  };

  const handleGoogleSuccess = async (response) => {
    try {
      const u = await googleLogin(response.credential);
      finishLogin(u);
    } catch {
      alert('Google Login Failed');
    }
  };



  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: '2rem' }}>
      <div className="glass-card db-fade" style={{ 
        display: 'flex', width: '100%', maxWidth: '900px', minHeight: '600px', 
        overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' 
      }}>
        {/* Left Side: Visual Branding */}
        <div style={{ 
          flex: 1, background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)', 
          display: 'flex', flexDirection: 'column', justifyContent: 'center', 
          alignItems: 'center', color: 'white', padding: '3rem', textAlign: 'center',
          position: 'relative'
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.1, background: 'url(https://www.transparenttextures.com/patterns/cubes.png)' }}></div>
          <h1 style={{ fontSize: '3rem', fontWeight: 800, letterSpacing: '8px', marginBottom: '1.5rem', color: 'var(--accent)' }}>SCENT & SOUL</h1>
          <p style={{ fontSize: '1.1rem', opacity: 0.8, letterSpacing: '2px', textTransform: 'uppercase' }}>Established in 2024</p>
          <div style={{ marginTop: '3rem', width: '100px', height: '2px', background: 'var(--accent)' }}></div>
          <p style={{ marginTop: '3rem', fontStyle: 'italic', maxWidth: '300px' }}>"Elevating lives through the essence of luxury."</p>
        </div>

        {/* Right Side: Form */}
        <div style={{ flex: 1, padding: '4rem 3rem', background: 'var(--card)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '2px', textTransform: 'uppercase' }}>{isRegister ? 'JOIN THE CIRCLE' : 'WELCOME BACK'}</h2>
            <p className="text-muted" style={{ marginTop: '0.5rem' }}>{isRegister ? 'Create your luxury account today.' : 'Please enter your credentials to proceed.'}</p>
          </header>
          
          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.25rem' }}>
            <div className="input-group">
              <input 
                type="text" 
                placeholder="Username or Email" 
                required 
                style={{ width: '100%', padding: '1.25rem', borderRadius: '12px', background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)' }}
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
              />
            </div>
            
            {isRegister && (
              <div className="input-group">
                <input 
                  type="email" 
                  placeholder="Email Address" 
                  required 
                  style={{ width: '100%', padding: '1.25rem', borderRadius: '12px', background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)' }}
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
            )}

            <div className="input-group">
              <input 
                type="password" 
                placeholder="Password" 
                required 
                style={{ width: '100%', padding: '1.25rem', borderRadius: '12px', background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)' }}
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>

            <button className="premium-btn" style={{ width: '100%', padding: '1.25rem', justifyContent: 'center', marginTop: '1rem', fontSize: '1rem', letterSpacing: '2px' }}>
              {isRegister ? 'REGISTER NOW' : 'SECURE LOGIN'}
            </button>
          </form>

          <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ flex: 1, height: '1px', background: 'var(--border)' }}></div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>OR CONTINUE WITH</span>
              <div style={{ flex: 1, height: '1px', background: 'var(--border)' }}></div>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => alert('Login Failed')}
                theme="filled_blue"
                shape="pill"
                text={isRegister ? 'signup_with' : 'signin_with'}
                width="400"
              />

            </div>

            <p style={{ marginTop: '2rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              {isRegister ? 'Already an esteemed member?' : "New to Scent & Soul?"}
              <span 
                style={{ marginLeft: '0.5rem', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }} 
                onClick={() => setIsRegister(!isRegister)}
              >
                {isRegister ? 'Login here' : 'Create an account'}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
