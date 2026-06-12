import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Send, 
  FileText, 
  Megaphone, 
  Users, 
  BarChart2, 
  Settings, 
  LogOut,
  X,
  Mail,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const Sidebar = ({ isOpen, toggleSidebar, collapsed, toggleCollapse }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/compose', icon: Send, label: 'Compose' },
    { path: '/templates', icon: FileText, label: 'Templates' },
    { path: '/campaigns', icon: Megaphone, label: 'Campaigns' },
    { path: '/contacts', icon: Users, label: 'Contacts' },
    { path: '/analytics', icon: BarChart2, label: 'Analytics' },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[99] md:hidden backdrop-blur-sm"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Content */}
      <aside 
        className={`
          sidebar
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Brand */}
        <div className={`sidebar-logo ${collapsed ? 'justify-center px-0' : 'justify-between'}`}>
          <div className="flex items-center gap-2">
            <Mail size={22} className="text-[var(--accent-primary)]" />
            {!collapsed && (
              <span className="font-bold text-lg tracking-tight text-[var(--text-primary)]">
                MailMaster<span className="text-[var(--accent-primary)]">Pro</span>
              </span>
            )}
          </div>
          {!collapsed && (
            <button 
              className="md:hidden p-1 rounded hover:bg-[var(--bg-hover)] text-[var(--text-muted)]"
              onClick={toggleSidebar}
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className={`sidebar-nav ${collapsed ? 'items-center px-1' : ''}`}>
          {!collapsed && (
            <p className="sidebar-section-label">
              Main Menu
            </p>
          )}
          
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              title={collapsed ? item.label : undefined}
              onClick={() => {
                if (window.innerWidth < 768) toggleSidebar();
              }}
              className={({ isActive }) => `
                sidebar-link
                ${collapsed ? 'justify-center px-0 w-10 h-10' : ''}
                ${isActive 
                  ? 'active' 
                  : ''}
              `}
            >
              <item.icon size={18} className="link-icon" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Footer Actions */}
        <div className="sidebar-footer flex flex-col gap-1">
          <NavLink
            to="/settings"
            title={collapsed ? 'Settings' : undefined}
            onClick={() => {
              if (window.innerWidth < 768) toggleSidebar();
            }}
            className={({ isActive }) => `
              sidebar-link
              ${collapsed ? 'justify-center px-0 w-10 h-10' : ''}
              ${isActive ? 'active' : ''}
            `}
          >
            <Settings size={18} className="link-icon" />
            {!collapsed && <span>Settings</span>}
          </NavLink>
          <button
            onClick={handleLogout}
            title={collapsed ? 'Logout' : undefined}
            className={`
              sidebar-link w-full text-left
              ${collapsed ? 'justify-center px-0 w-10 h-10' : ''}
              hover:bg-red-500/10 hover:text-red-500
            `}
          >
            <LogOut size={18} className="link-icon" />
            {!collapsed && <span>Logout</span>}
          </button>
          
          {/* Desktop Collapse Toggle */}
          <button
            onClick={toggleCollapse}
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            className={`
              sidebar-link w-full text-left mt-4 border-t border-[var(--border-color)] pt-3 rounded-none
              ${collapsed ? 'justify-center px-0 w-10 h-10 border-t-0 pt-0 mt-2' : ''}
            `}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            {!collapsed && <span>Collapse Sidebar</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
