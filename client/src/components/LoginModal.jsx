import React, { useState } from 'react';
import { X, LogIn, Mail, Lock } from 'lucide-react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import { isFirebaseConfigured, auth, googleProvider } from '../firebase';
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';

export const LoginModal = ({ isOpen, onClose }) => {
  const { mockLogin, refreshData } = useMusicPlayer();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please fill in all fields.');
      setLoading(false);
      return;
    }

    if (isFirebaseConfigured && auth) {
      try {
        await signInWithEmailAndPassword(auth, email, password);
        onClose();
        refreshData();
      } catch (err) {
        setError(err.message || 'Login failed. Please check credentials.');
      }
    } else {
      // Mock Login Bypass
      mockLogin(email, password);
      onClose();
      refreshData();
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setError('');
    if (isFirebaseConfigured && auth && googleProvider) {
      try {
        await signInWithPopup(auth, googleProvider);
        onClose();
        refreshData();
      } catch (err) {
        setError(err.message || 'Google sign-in failed.');
      }
    } else {
      // Mock Login Bypass
      mockLogin('google-user@example.com', 'google-pass');
      onClose();
      refreshData();
    }
  };

  const handleMockGuestLogin = () => {
    mockLogin('guest-user@antify.com', 'guest-pass');
    onClose();
    refreshData();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(0,0,0,0.85)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      backdropFilter: 'blur(8px)'
    }}>
      <div className="glass animate-slideup" style={{
        maxWidth: '400px',
        width: '90%',
        borderRadius: '16px',
        padding: '32px',
        position: 'relative'
      }}>
        {/* Close Button */}
        <button onClick={onClose} style={{ position: 'absolute', right: '16px', top: '16px', color: 'var(--text-secondary)' }}>
          <X size={20} />
        </button>

        <h2 style={{ fontSize: '26px', fontWeight: 800, textAlign: 'center', marginBottom: '8px' }}>Sign In</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '24px' }}>
          Connect to your library and start listening
        </p>

        {error && (
          <div style={{
            background: 'rgba(235, 94, 85, 0.1)',
            border: '1px solid rgba(235, 94, 85, 0.3)',
            borderRadius: '8px',
            padding: '12px',
            fontSize: '13px',
            color: '#eb5e55',
            marginBottom: '16px',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ position: 'relative' }}>
            <input 
              type="email" 
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px 12px 42px',
                borderRadius: '8px',
                background: 'var(--bg-surface-hover)',
                border: '1px solid var(--border-color)',
                color: '#fff',
                outline: 'none'
              }}
            />
            <Mail size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          </div>

          <div style={{ position: 'relative' }}>
            <input 
              type="password" 
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px 12px 42px',
                borderRadius: '8px',
                background: 'var(--bg-surface-hover)',
                border: '1px solid var(--border-color)',
                color: '#fff',
                outline: 'none'
              }}
            />
            <Lock size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ width: '100%', padding: '12px', borderRadius: '8px', marginTop: '8px' }}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0', color: 'var(--text-muted)', fontSize: '12px' }}>
          <hr style={{ flex: 1, border: 'none', height: '1px', backgroundColor: 'var(--border-color)' }} />
          <span style={{ padding: '0 8px' }}>OR</span>
          <hr style={{ flex: 1, border: 'none', height: '1px', backgroundColor: 'var(--border-color)' }} />
        </div>

        <button 
          onClick={handleGoogleLogin}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid var(--border-color)',
            background: 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            fontWeight: 600,
            fontSize: '14px',
            marginBottom: '10px'
          }}
        >
          <img src="https://docs.kodular.io/guides/component-examples/google-sign-in/google-logo.png" alt="Google" style={{ width: '18px' }} />
          Continue with Google
        </button>

        {/* Quick Mock Login Bypass Button */}
        <button 
          onClick={handleMockGuestLogin}
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: '8px',
            background: 'rgba(29, 185, 84, 0.1)',
            color: 'var(--color-primary)',
            border: '1px solid rgba(29, 185, 84, 0.2)',
            fontWeight: 700,
            fontSize: '13px',
            marginTop: '8px'
          }}
        >
          🚀 Quick Mock Login (Offline Bypass)
        </button>
      </div>
    </div>
  );
};
