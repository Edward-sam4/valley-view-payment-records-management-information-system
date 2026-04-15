import React, { useState } from 'react';
import axios from 'axios';
import { GraduationCap, Eye, EyeOff } from 'lucide-react';

function Login({ onLogin }) {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginRole, setLoginRole] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleLogin = async (role) => {
    setError('');
    setLoading(true);
    setLoginRole(role);

    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        ...formData,
        role: role
      });
      onLogin(response.data.token, response.data.user);
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
      setLoginRole('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #2563eb 100%)',
      padding: '1rem'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '3rem',
        width: '100%',
        maxWidth: '400px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '80px',
            height: '80px',
            margin: '0 auto 1rem',
            borderRadius: '8px',
            overflow: 'hidden'
          }}>
            <img 
              src="/logo.webp" 
              alt="Valley View Logo" 
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          </div>
          <h1 style={{
            fontSize: '1.5rem',
            color: '#111827',
            marginBottom: '0.5rem'
          }}>
            Valley View PRMS
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
            Payment Record Management System
          </p>
        </div>

        {error && (
          <div style={{
            background: '#fee2e2',
            color: '#991b1b',
            padding: '0.75rem',
            borderRadius: '6px',
            marginBottom: '1rem',
            fontSize: '0.875rem'
          }}>
            {error}
          </div>
        )}

        <div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '500',
              color: '#374151',
              fontSize: '0.875rem'
            }}>
              Username
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '1rem'
              }}
              placeholder="Enter username"
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block',
              marginBottom: '0.5rem',
              fontWeight: '500',
              color: '#374151',
              fontSize: '0.875rem'
            }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  paddingRight: '2.5rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '1rem'
                }}
                placeholder="Enter password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
            <button
              type="button"
              disabled={loading || !formData.username || !formData.password}
              onClick={() => handleLogin('admin')}
              style={{
                flex: 1,
                padding: '0.75rem',
                background: loginRole === 'admin' ? '#1e40af' : '#374151',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '0.875rem',
                fontWeight: '500',
                cursor: loading || !formData.username || !formData.password ? 'not-allowed' : 'pointer',
                opacity: loading || !formData.username || !formData.password ? 0.5 : 1
              }}
            >
              {loading ? 'Signing in...' : 'Login as Admin'}
            </button>
            <button
              type="button"
              disabled={loading || !formData.username || !formData.password}
              onClick={() => handleLogin('bursar')}
              style={{
                flex: 1,
                padding: '0.75rem',
                background: loginRole === 'bursar' ? '#10b981' : '#374151',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '0.875rem',
                fontWeight: '500',
                cursor: loading || !formData.username || !formData.password ? 'not-allowed' : 'pointer',
                opacity: loading || !formData.username || !formData.password ? 0.5 : 1
              }}
            >
              {loading ? 'Signing in...' : 'Login as Bursar'}
            </button>
          </div>
        </div>

        <div style={{
          marginTop: '1.5rem',
          padding: '1rem',
          background: '#f3f4f6',
          borderRadius: '6px',
          fontSize: '0.75rem',
          color: '#6b7280'
        }}>
          <p style={{ marginBottom: '0.5rem', fontWeight: '600' }}>Default Credentials:</p>
          <p>Admin: admin / admin123</p>
          <p>Bursar: bursar / bursar123</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
