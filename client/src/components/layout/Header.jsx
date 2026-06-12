import React from 'react';
import { Menu, Search, Bell } from 'lucide-react';
import Avatar from '../ui/Avatar';
import { useAuth } from '../../hooks/useAuth';
import ThemeToggle from '../common/ThemeToggle';

const Header = ({ toggleSidebar }) => {
  const { user } = useAuth();

  return (
    <header className="header">
      <div className="header-left">
        <button 
          onClick={toggleSidebar}
          className="p-2 rounded-md hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] focus:outline-none md:hidden"
          aria-label="Toggle Menu"
        >
          <Menu size={20} />
        </button>
        
        {/* Modern search bar container */}
        <div className="hidden sm:flex items-center bg-[var(--bg-glass)] border border-[var(--border-color)] rounded-md px-3 py-1.5 focus-within:border-[var(--accent-primary)] transition-all duration-200">
          <Search size={16} className="text-[var(--text-secondary)]" />
          <input 
            type="text" 
            placeholder="Search dashboard... (Ctrl+K)" 
            className="bg-transparent border-none focus:outline-none ml-2 text-sm w-64 text-[var(--text-primary)] placeholder-[var(--text-muted)]"
            onFocus={() => {
              // Trigger global search modal if focused
              const event = new KeyboardEvent('keydown', {
                key: 'k',
                ctrlKey: true,
                bubbles: true
              });
              document.dispatchEvent(event);
            }}
          />
        </div>
      </div>

      <div className="header-right">
        <ThemeToggle />
        
        <button 
          className="relative p-2 rounded-full hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] transition-colors"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-[var(--bg-secondary)]"></span>
        </button>
        
        <div className="flex items-center gap-3 cursor-pointer border-l pl-4 border-[var(--border-color)]">
          <div className="hidden md:block text-right">
            <p className="text-sm font-semibold text-[var(--text-primary)] leading-tight">{user?.name || 'User'}</p>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{user?.role || 'Administrator'}</p>
          </div>
          <Avatar user={user} size="md" />
        </div>
      </div>
    </header>
  );
};

export default Header;
