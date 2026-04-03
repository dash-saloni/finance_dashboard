import React, { useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  LayoutDashboard, 
  ArrowRightLeft, 
  PieChart, 
  Wallet,
  Menu,
  X,
  Moon,
  Sun
} from 'lucide-react';
import './Layout.css';

const Sidebar = ({ isOpen, setIsOpen, currentView, setCurrentView }) => {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: ArrowRightLeft },
  ];

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-0 lg:hidden"
          onClick={() => setIsOpen(false)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 5 }}
        />
      )}
      
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <Wallet size={28} />
          </div>
          <div className="sidebar-title">FinDash</div>
          <button className="mobile-toggle lg-hidden" onClick={() => setIsOpen(false)} style={{ marginLeft: 'auto' }}>
            <X size={24} />
          </button>
        </div>
        
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${currentView === item.id ? 'active' : ''}`}
                onClick={() => {
                  setCurrentView(item.id);
                  setIsOpen(false);
                }}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
};

const Header = ({ toggleSidebar, title }) => {
  const { role, setRole, theme, toggleTheme } = useDashboard();
  const [profileOpen, setProfileOpen] = useState(false);

  const isViewer = role === 'Viewer';
  const displayName = isViewer ? 'John Doe' : 'Admin';
  const initials = isViewer ? 'JD' : 'A';
  const email = isViewer ? 'john.doe@example.com' : 'admin@finance.app';

  return (
    <header className="main-header">
      <div className="header-left" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button className="mobile-toggle" onClick={toggleSidebar}>
          <Menu size={24} />
        </button>
        <h1 className="page-title">{title}</h1>
      </div>
      
      <div className="header-right">
        <div className="role-selector">
          <label htmlFor="role-select">Role:</label>
          <select 
            id="role-select" 
            className="role-select"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="Admin">Admin</option>
            <option value="Viewer">Viewer</option>
          </select>
        </div>
        
        <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle Theme">
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        
        <div className="user-profile-wrapper">
          <button 
            className="user-profile" 
            onClick={() => setProfileOpen(!profileOpen)}
          >
            <div className="avatar">{initials}</div>
            <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{displayName}</span>
          </button>
          
          {profileOpen && (
            <div className="profile-dropdown glass">
              <div className="profile-dropdown-header">
                <strong>{displayName}</strong>
                <p>{email}</p>
              </div>
              <div className="profile-dropdown-body">
                <span className="role-badge">{role} Privilege</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

const Layout = ({ children, currentView, setCurrentView }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const titleMap = {
    overview: 'Dashboard Overview',
    transactions: 'Transactions'
  };

  return (
    <div className="layout-container">
      <Sidebar 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen} 
        currentView={currentView}
        setCurrentView={setCurrentView}
      />
      <main className="main-content">
        <Header 
          toggleSidebar={() => setSidebarOpen(prev => !prev)} 
          title={titleMap[currentView] || 'Dashboard'}
        />
        <div className="page-content bg-color">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
