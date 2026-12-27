import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, getDashboardPath } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="pc-navbar">
      <div className="pc-navbar-inner">
        <Link to="/" className="pc-brand">
          <span className="pc-brand-mark">PC</span>
          <span>ProConnect</span>
        </Link>

        <nav className="pc-nav-links" aria-label="Main navigation">
          <Link to="/" className={`pc-nav-link ${isActive('/') ? 'active' : ''}`}>Home</Link>
          <Link to="/search" className={`pc-nav-link ${isActive('/search') ? 'active' : ''}`}>Search</Link>
          <Link to="/professionals" className={`pc-nav-link ${isActive('/professionals') ? 'active' : ''}`}>Professionals</Link>
          <Link to="/register" className={`pc-nav-link ${isActive('/register') ? 'active' : ''}`}>Join as Pro</Link>
          <Link to="/support" className={`pc-nav-link ${isActive('/support') ? 'active' : ''}`}>Support</Link>
        </nav>

        <div className="pc-nav-actions">
          {user ? (
            <>
              <Link to={getDashboardPath(user.role)} className="pc-btn pc-btn-primary pc-btn-sm">
                Dashboard
              </Link>
              <button type="button" onClick={handleLogout} className="pc-btn pc-btn-secondary pc-btn-sm">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="pc-btn pc-btn-ghost pc-btn-sm">Log in</Link>
              <Link to="/signup" className="pc-btn pc-btn-primary pc-btn-sm">Get Started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
