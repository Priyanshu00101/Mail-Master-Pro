import React, { useState, useEffect } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAuth } from '../../hooks/useAuth';

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('sidebar-collapsed') === 'true';
  });
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  useEffect(() => {
    document.documentElement.style.setProperty('--sidebar-width', collapsed ? '72px' : '260px');
    localStorage.setItem('sidebar-collapsed', String(collapsed));
  }, [collapsed]);

  // If not authenticated, redirect to login
  if (!isAuthenticated && !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const toggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  return (
    <div className="flex h-screen bg-[var(--bg-primary)] overflow-hidden">
      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen} 
        toggleSidebar={toggleSidebar} 
        collapsed={collapsed}
        toggleCollapse={toggleCollapse}
      />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 w-full overflow-hidden transition-all duration-300 ease-in-out">
        {/* Header */}
        <Header toggleSidebar={toggleSidebar} collapsed={collapsed} />
        
        {/* Main Content Scrollable Area */}
        <main className="main-content overflow-y-auto relative z-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
