import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  DollarSign, 
  FileText, 
  LogOut,
  GraduationCap,
  Menu,
  X,
  CreditCard,
  Settings
} from 'lucide-react';

function Sidebar({ user, onLogout }) {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/students', icon: Users, label: 'Students' },
    { path: '/payments', icon: DollarSign, label: 'Payments' },
    { path: '/expenses', icon: CreditCard, label: 'Expenses' },
    { path: '/reports', icon: FileText, label: 'Reports' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        style={{
          position: 'fixed',
          top: '1rem',
          left: isCollapsed ? '1rem' : '270px',
          zIndex: 1000,
          background: '#1e3a8a',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          padding: '0.5rem',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }}
      >
        {isCollapsed ? <Menu size={20} /> : <X size={20} />}
      </button>

      <aside style={{
        width: isCollapsed ? '0' : '260px',
        background: '#1e3a8a',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        height: '100vh',
        left: 0,
        top: 0,
        transition: 'width 0.3s ease',
        overflow: 'hidden',
        zIndex: 999
      }}>
      <div style={{
        padding: '1.5rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            background: 'transparent'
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
          <div>
            <h2 style={{
              fontSize: '1rem',
              fontWeight: '700',
              margin: 0
            }}>
              Valley View
            </h2>
            <p style={{
              fontSize: '0.75rem',
              color: 'rgba(255, 255, 255, 0.7)',
              margin: 0
            }}>
              PRMS
            </p>
          </div>
        </div>
      </div>

      <nav style={{ flex: 1, padding: '1rem' }}>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path} style={{ marginBottom: '0.5rem' }}>
                <Link
                  to={item.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 1rem',
                    borderRadius: '6px',
                    color: isActive ? 'white' : 'rgba(255, 255, 255, 0.7)',
                    background: isActive ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                    textDecoration: 'none',
                    transition: 'all 0.2s'
                  }}
                >
                  <Icon size={20} />
                  <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div style={{
        padding: '1rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <div style={{
          marginBottom: '1rem',
          padding: '0.75rem',
          background: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '6px'
        }}>
          <p style={{
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.7)',
            margin: '0 0 0.25rem'
          }}>
            Logged in as
          </p>
          <p style={{
            fontSize: '0.875rem',
            fontWeight: '600',
            margin: 0
          }}>
            {user?.fullName}
          </p>
          <p style={{
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.7)',
            margin: '0.25rem 0 0'
          }}>
            {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
          </p>
        </div>

        <button
          onClick={onLogout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.75rem',
            background: 'transparent',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '6px',
            color: 'white',
            cursor: 'pointer',
            fontSize: '0.875rem',
            fontWeight: '500',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            e.target.style.background = 'rgba(255, 255, 255, 0.1)';
          }}
          onMouseLeave={(e) => {
            e.target.style.background = 'transparent';
          }}
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
    </>
  );
}

export default Sidebar;
