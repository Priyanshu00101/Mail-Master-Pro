import React, { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mailmaster-favorites') || '[]');
    } catch { return []; }
  });
  const [recentActivity, setRecentActivity] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mailmaster-recent-activity') || '[]');
    } catch { return []; }
  });

  const toggleSidebar = useCallback(() => {
    setSidebarOpen(prev => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  const addNotification = useCallback((notification) => {
    const id = Date.now().toString();
    setNotifications(prev => [{ id, ...notification, createdAt: new Date().toISOString() }, ...prev]);
    return id;
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const toggleFavorite = useCallback((item) => {
    setFavorites(prev => {
      const exists = prev.find(f => f.id === item.id && f.type === item.type);
      const updated = exists
        ? prev.filter(f => !(f.id === item.id && f.type === item.type))
        : [...prev, item];
      localStorage.setItem('mailmaster-favorites', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addRecentActivity = useCallback((activity) => {
    setRecentActivity(prev => {
      const updated = [{ id: Date.now().toString(), ...activity, timestamp: new Date().toISOString() }, ...prev].slice(0, 50);
      localStorage.setItem('mailmaster-recent-activity', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearRecentActivity = useCallback(() => {
    setRecentActivity([]);
    localStorage.removeItem('mailmaster-recent-activity');
  }, []);

  const value = {
    sidebarOpen,
    setSidebarOpen,
    toggleSidebar,
    closeSidebar,
    globalSearch,
    setGlobalSearch,
    notifications,
    addNotification,
    removeNotification,
    clearNotifications,
    favorites,
    toggleFavorite,
    recentActivity,
    addRecentActivity,
    clearRecentActivity,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export default AppContext;
