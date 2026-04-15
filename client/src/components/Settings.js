import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Settings, Palette, User, Mail, Key, Save, Eye, EyeOff } from 'lucide-react';

function Settings() {
  const [activeTab, setActiveTab] = useState('appearance');
  const [backgroundColor, setBackgroundColor] = useState('#f3f4f6');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [linkCode, setLinkCode] = useState('');
  const [showLinkCode, setShowLinkCode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [emailData, setEmailData] = useState({
    email: '',
    verificationCode: ''
  });

  const [userData, setUserData] = useState({
    fullName: '',
    username: ''
  });

  const colorOptions = [
    { name: 'Light Gray', value: '#f3f4f6' },
    { name: 'Blue', value: '#dbeafe' },
    { name: 'Green', value: '#d1fae5' },
    { name: 'Purple', value: '#e9d5ff' },
    { name: 'Orange', value: '#fed7aa' },
    { name: 'Pink', value: '#fce7f3' },
    { name: 'White', value: '#ffffff' },
    { name: 'Dark', value: '#1f2937' }
  ];

  useEffect(() => {
    fetchUserData();
    const savedBgColor = localStorage.getItem('backgroundColor');
    if (savedBgColor) {
      setBackgroundColor(savedBgColor);
      document.body.style.backgroundColor = savedBgColor;
    }
  }, []);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      setUserData({
        fullName: user.fullName || '',
        username: user.username || ''
      });
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const handleBackgroundChange = (color) => {
    setBackgroundColor(color);
    document.body.style.backgroundColor = color;
    localStorage.setItem('backgroundColor', color);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New passwords do not match!');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.put('http://localhost:5000/api/auth/change-password', passwordData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Password changed successfully!');
      setShowPasswordModal(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      alert('Error changing password: ' + (error.response?.data?.error || 'Please try again.'));
    }
  };

  const handleEmailLink = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      
      if (emailData.verificationCode) {
        // Verify code
        const response = await axios.post('http://localhost:5000/api/auth/verify-email-link', {
          email: emailData.email,
          code: emailData.verificationCode
        }, { headers: { Authorization: `Bearer ${token}` } });
        
        alert('Email linked successfully!');
        setShowEmailModal(false);
        setEmailData({ email: '', verificationCode: '' });
      } else {
        // Send code
        const response = await axios.post('http://localhost:5000/api/auth/send-email-link-code', {
          email: emailData.email
        }, { headers: { Authorization: `Bearer ${token}` } });
        
        setLinkCode(response.data.code);
        setShowLinkCode(true);
      }
    } catch (error) {
      alert('Error: ' + (error.response?.data?.error || 'Please try again.'));
    }
  };

  const generateLinkCode = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setLinkCode(code);
    setShowLinkCode(true);
  };

  return (
    <div className="container" style={{ position: 'relative', zIndex: 1 }}>
      <div className="header">
        <h1>Settings</h1>
        <p>Manage your application preferences and account</p>
      </div>

      {/* Tab Navigation */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        marginBottom: '2rem',
        borderBottom: '1px solid #e5e7eb',
        paddingBottom: '0.5rem',
        position: 'relative',
        zIndex: 1
      }}>
        {['appearance', 'account', 'security', 'linking'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '0.5rem 1rem',
              background: activeTab === tab ? '#1e40af' : 'transparent',
              color: activeTab === tab ? 'white' : '#6b7280',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '500',
              fontSize: '0.875rem'
            }}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Appearance Tab */}
      {activeTab === 'appearance' && (
        <div className="card" style={{ position: 'relative', zIndex: 1 }}>
          <div className="card-header">
            <h2>Appearance</h2>
            <Palette size={20} />
          </div>
          <div style={{ padding: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem', fontSize: '1.125rem', fontWeight: '600' }}>
              Background Color
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '1rem'
            }}>
              {colorOptions.map((color) => (
                <button
                  key={color.value}
                  onClick={() => handleBackgroundChange(color.value)}
                  style={{
                    padding: '1rem',
                    border: backgroundColor === color.value ? '2px solid #1e40af' : '2px solid #e5e7eb',
                    borderRadius: '8px',
                    background: color.value,
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{
                    width: '40px',
                    height: '40px',
                    background: color.value,
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    margin: '0 auto 0.5rem'
                  }} />
                  <div style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                    {color.name}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Account Tab */}
      {activeTab === 'account' && (
        <div className="card" style={{ position: 'relative', zIndex: 1 }}>
          <div className="card-header">
            <h2>Account Information</h2>
            <User size={20} />
          </div>
          <div style={{ padding: '1.5rem' }}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Full Name
              </label>
              <input
                type="text"
                value={userData.fullName}
                onChange={(e) => setUserData({ ...userData, fullName: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px'
                }}
              />
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Username
              </label>
              <input
                type="text"
                value={userData.username}
                onChange={(e) => setUserData({ ...userData, username: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px'
                }}
              />
            </div>
            <button className="btn btn-primary">
              <Save size={18} />
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="card" style={{ position: 'relative', zIndex: 1 }}>
          <div className="card-header">
            <h2>Security</h2>
            <Key size={20} />
          </div>
          <div style={{ padding: '1.5rem' }}>
            <button
              className="btn btn-secondary"
              onClick={() => setShowPasswordModal(true)}
            >
              <Key size={18} />
              Change Password
            </button>
          </div>
        </div>
      )}

      {/* Linking Tab */}
      {activeTab === 'linking' && (
        <div className="card" style={{ position: 'relative', zIndex: 1 }}>
          <div className="card-header">
            <h2>Email Linking</h2>
            <Mail size={20} />
          </div>
          <div style={{ padding: '1.5rem' }}>
            <p style={{ marginBottom: '1rem', color: '#6b7280' }}>
              Link your email account to enable system access from other devices.
            </p>
            <button
              className="btn btn-secondary"
              onClick={() => setShowEmailModal(true)}
            >
              <Mail size={18} />
              Link Email Account
            </button>
            {showLinkCode && (
              <div style={{
                marginTop: '1rem',
                padding: '1rem',
                background: '#f3f4f6',
                borderRadius: '6px'
              }}>
                <p style={{ fontWeight: '600', marginBottom: '0.5rem' }}>
                  Your verification code:
                </p>
                <div style={{
                  fontSize: '1.5rem',
                  fontWeight: 'bold',
                  color: '#1e40af',
                  textAlign: 'center',
                  padding: '0.5rem',
                  background: 'white',
                  border: '2px solid #1e40af',
                  borderRadius: '4px',
                  fontFamily: 'monospace'
                }}>
                  {linkCode}
                </div>
                <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem' }}>
                  Share this code with the person who needs access to your system.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)} style={{ zIndex: 2 }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Change Password</h3>
              <button className="modal-close" onClick={() => setShowPasswordModal(false)}>×</button>
            </div>
            <form onSubmit={handlePasswordChange}>
              <div className="form-group">
                <label>Current Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    style={{ width: '100%', paddingRight: '2.5rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '0.5rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label>New Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    style={{ width: '100%', paddingRight: '2.5rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    style={{
                      position: 'absolute',
                      right: '0.5rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowPasswordModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Change Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Email Linking Modal */}
      {showEmailModal && (
        <div className="modal-overlay" onClick={() => setShowEmailModal(false)} style={{ zIndex: 2 }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Link Email Account</h3>
              <button className="modal-close" onClick={() => setShowEmailModal(false)}>×</button>
            </div>
            <form onSubmit={handleEmailLink}>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  required
                  value={emailData.email}
                  onChange={(e) => setEmailData({ ...emailData, email: e.target.value })}
                  placeholder="Enter email address"
                />
              </div>
              {linkCode && (
                <div className="form-group">
                  <label>Verification Code</label>
                  <input
                    type="text"
                    value={emailData.verificationCode}
                    onChange={(e) => setEmailData({ ...emailData, verificationCode: e.target.value })}
                    placeholder="Enter verification code"
                  />
                </div>
              )}
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowEmailModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {linkCode ? 'Verify Code' : 'Send Code'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;
