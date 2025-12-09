import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './Header.css';

const Header = () => {
  const { getCartCount } = useCart();
  const { user, isAdmin, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [showUserMenu, setShowUserMenu] = useState(false);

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

        <nav className="nav">
          <Link to="/" className="nav-link">Início</Link>
          <Link to="/about" className="nav-link">Sobre</Link>
          <Link to="/help" className="nav-link">Ajuda</Link>
        </nav>

        <div className="header-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Alternar tema">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          <Link to="/cart" className="nav-link cart-link">
            <span className="cart-icon">🛒</span>
            {getCartCount() > 0 && (
              <span className="cart-badge">{getCartCount()}</span>
            )}
            Carrinho
          </Link>

          {isAuthenticated() ? (
            <div className="user-menu">
              <button 
                className="user-button"
                onClick={() => setShowUserMenu(!showUserMenu)}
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
                    onClick={() => setShowUserMenu(false)}
                  >
                    ⚙️ Meu Perfil
                  </Link>
                  {isAdmin() && (
                    <Link 
                      to="/admin" 
                      className="dropdown-link"
                      onClick={() => setShowUserMenu(false)}
                    >
                      ⚙️ Painel Admin
                    </Link>
                  )}
                  {!isAdmin() && (
                    <Link 
                      to="/my-orders" 
                      className="dropdown-link"
                      onClick={() => setShowUserMenu(false)}
                    >
                      📦 Meus Pedidos
                    </Link>
                  )}
                  <button 
                    className="logout-button"
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
                    }}
                  >
                    🚪 Sair
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="primary-link">
              Entrar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
export default Header;