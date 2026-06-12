import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, Bell, User, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import Avatar from '../ui/Avatar';
import ThemeToggle from '../common/ThemeToggle';
import GlobalSearch from '../common/GlobalSearch';

export default function Header() {
  const { user, logout } = useAuth();
  const { toggleSidebar, notifications } = useApp();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(true);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="header">
        <div className="header-left">
          <button className="header-menu-btn" onClick={toggleSidebar}>
            <Menu size={20} />
          </button>
          <button
            className="search-bar"
            onClick={() => setShowSearch(true)}
            style={{ textAlign: 'left' }}
          >
            <Search size={16} className="search-icon" />
            <span className="search-input" style={{
              color: 'var(--text-muted)',
              pointerEvents: 'none',
              display: 'block',
              padding: '8px 36px 8px 38px',
              fontSize: '0.8125rem',
            }}>
              Search...
            </span>
            <span className="search-shortcut">⌘K</span>
          </button>
        </div>

        <div className="header-right">
          <ThemeToggle />

          <div className="notification-bell">
            <button className="btn btn-icon btn-ghost" onClick={() => {}}>
              <Bell size={20} />
            </button>
            {notifications.length > 0 && (
              <span className="notification-count">
                {notifications.length > 9 ? '9+' : notifications.length}
              </span>
            )}
          </div>

          <div className="dropdown" ref={dropdownRef}>
            <Avatar
              src={user?.avatar}
              name={user?.name || 'User'}
              size="sm"
              status="online"
              onClick={() => setShowDropdown(!showDropdown)}
            />
            {showDropdown && (
              <div className="dropdown-menu">
                <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border-color)', marginBottom: 4 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{user?.name || 'User'}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.email || ''}</div>
                </div>
                <button className="dropdown-item" onClick={() => { setShowDropdown(false); navigate('/profile'); }}>
                  <User size={16} /> Profile
                </button>
                <button className="dropdown-item" onClick={() => { setShowDropdown(false); navigate('/settings'); }}>
                  <Settings size={16} /> Settings
                </button>
                <div className="dropdown-divider" />
                <button className="dropdown-item danger" onClick={handleLogout}>
                  <LogOut size={16} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <GlobalSearch isOpen={showSearch} onClose={() => setShowSearch(false)} />
    </>
  );
}
