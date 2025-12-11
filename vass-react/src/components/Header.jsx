import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './Header.css';

const Header = () => {
  const { getCartCount } = useCart();
  const { user, isAdmin, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
      setSearchTerm('');
    }
  };

  return (
    <header className="header">
      <div className="container header-container">
        <Link to="/" className="logo">
          <span className="logo-icon">VC</span>
          <div className="logo-text">
            <span className="logo-primary">VassCommerce</span>
            <span className="logo-subtitle">experiência elevada</span>
          </div>
        </Link>

        <button 
          className="mobile-menu-toggle"
          onClick={() => setShowMobileMenu(!showMobileMenu)}
          aria-label="Toggle menu"
        >
          <span className={showMobileMenu ? 'hamburger active' : 'hamburger'}>
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>

        <nav className={`nav ${showMobileMenu ? 'nav-open' : ''}`}>
          <Link to="/" className="nav-link" onClick={() => setShowMobileMenu(false)}>Início</Link>
          <Link to="/about" className="nav-link" onClick={() => setShowMobileMenu(false)}>Sobre</Link>
          <Link to="/help" className="nav-link" onClick={() => setShowMobileMenu(false)}>Ajuda</Link>
        </nav>

        <form className="header-search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Buscar produtos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input-header"
          />
          <button type="submit" className="search-button-header" aria-label="Buscar">
            🔍
          </button>
        </form>

        <div className="header-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Alternar tema">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <Link to="/cart" className="nav-link cart-link" onClick={() => setShowMobileMenu(false)}>
            <span className="cart-icon">🛒</span>
            {getCartCount() > 0 && (
              <span className="cart-badge">{getCartCount()}</span>
            )}
            <span className="cart-text">Carrinho</span>
          </Link>

          {isAuthenticated() ? (
            <div className="user-menu">
              <button 
                className="user-button"
                onClick={() => {
                  setShowUserMenu(!showUserMenu);
                  setShowMobileMenu(false);
                }}
              >
                {user.profileImage ? (
                  <img src={user.profileImage} alt="Perfil" className="user-avatar-image" />
                ) : (
                  <span className="user-avatar">👤</span>
                )}
                <span className="user-name">{user.name}</span>
                <span className="dropdown-arrow">▼</span>
              </button>
              {showUserMenu && (
                <div className="user-dropdown">
                  <div className="user-info">
                    <strong>{user.name}</strong>
                    <span className="user-email">{user.email}</span>
                    {isAdmin() && <span className="admin-badge">Administrador</span>}
                  </div>
                  <Link 
                    to="/profile" 
                    className="dropdown-link"
                    onClick={() => {
                      setShowUserMenu(false);
                      setShowMobileMenu(false);
                    }}
                  >
                    ⚙️ Meu Perfil
                  </Link>
                  {isAdmin() && (
                    <Link 
                      to="/admin" 
                      className="dropdown-link"
                      onClick={() => {
                        setShowUserMenu(false);
                        setShowMobileMenu(false);
                      }}
                    >
                      ⚙️ Painel Admin
                    </Link>
                  )}
                  {!isAdmin() && (
                    <Link 
                      to="/my-orders" 
                      className="dropdown-link"
                      onClick={() => {
                        setShowUserMenu(false);
                        setShowMobileMenu(false);
                      }}
                    >
                      📦 Meus Pedidos
                    </Link>
                  )}
                  <button 
                    className="logout-button"
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
                      setShowMobileMenu(false);
                    }}
                  >
                    🚪 Sair
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="primary-link" onClick={() => setShowMobileMenu(false)}>
              Entrar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
export default Header;