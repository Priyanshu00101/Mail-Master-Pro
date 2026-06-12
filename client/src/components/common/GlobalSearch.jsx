import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Search, Mail, FileText, Megaphone, Users, X } from 'lucide-react';

const searchItems = [
  { type: 'page', title: 'Dashboard', subtitle: 'Overview and stats', path: '/', icon: Search },
  { type: 'page', title: 'Compose Email', subtitle: 'Write a new email', path: '/compose', icon: Mail },
  { type: 'page', title: 'Templates', subtitle: 'Manage email templates', path: '/templates', icon: FileText },
  { type: 'page', title: 'Campaigns', subtitle: 'Email campaigns', path: '/campaigns', icon: Megaphone },
  { type: 'page', title: 'Contacts', subtitle: 'Contact management', path: '/contacts', icon: Users },
  { type: 'page', title: 'Analytics', subtitle: 'Performance reports', path: '/analytics', icon: Search },
  { type: 'page', title: 'Settings', subtitle: 'App settings', path: '/settings', icon: Search },
  { type: 'page', title: 'Profile', subtitle: 'Your profile', path: '/profile', icon: Search },
  { type: 'page', title: 'Activity Log', subtitle: 'Recent activity', path: '/activity', icon: Search },
];

export default function GlobalSearch({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const filteredItems = query.trim()
    ? searchItems.filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.subtitle.toLowerCase().includes(query.toLowerCase())
      )
    : searchItems;

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = useCallback((item) => {
    navigate(item.path);
    onClose();
  }, [navigate, onClose]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, filteredItems.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && filteredItems[selectedIndex]) {
      e.preventDefault();
      handleSelect(filteredItems[selectedIndex]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  }, [filteredItems, selectedIndex, handleSelect, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="global-search-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="global-search-modal"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="global-search-input-wrapper">
              <Search size={20} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <input
                ref={inputRef}
                className="global-search-input"
                placeholder="Search pages, commands..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <button className="btn btn-ghost btn-sm" onClick={onClose}>
                <X size={16} />
              </button>
            </div>

            <div className="global-search-results">
              {filteredItems.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                  No results found
                </div>
              ) : (
                <>
                  <div className="global-search-category">Pages</div>
                  {filteredItems.map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.path}
                        className={`global-search-item ${i === selectedIndex ? 'highlighted' : ''}`}
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => setSelectedIndex(i)}
                      >
                        <div className="item-icon">
                          <Icon size={16} />
                        </div>
                        <div className="item-text">
                          <div className="item-title">{item.title}</div>
                          <div className="item-subtitle">{item.subtitle}</div>
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>

            <div className="global-search-footer">
              <span><kbd>↑↓</kbd> Navigate</span>
              <span><kbd>↵</kbd> Open</span>
              <span><kbd>Esc</kbd> Close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
