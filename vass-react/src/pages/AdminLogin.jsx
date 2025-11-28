import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import './AdminLogin.css';

const AdminLogin = () => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAdminAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();    
    if (login(password)) {
      navigate('/admin');
    } else {
      setError('Senha incorreta! Tente novamente.');
      setPassword('');
    }
  };
  return (
    <div className="admin-login-page">
      <div className="login-container">
        <div className="login-header">
          <span className="lock-icon">🔒</span>
          <h1>Acesso Administrativo</h1>
          <p>Digite a senha para acessar o painel</p>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="password">Senha:</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Digite a senha"
              autoFocus
              required
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" className="login-btn">
            Entrar
          </button>
          <div className="login-info">
            <p><strong>💡 Dica:</strong> Senha padrão: <code>admin123</code></p>
            <p className="info-note">Você pode alterar a senha em <code>src/context/AdminAuthContext.jsx</code></p>
          </div>
        </form>
        <button className="back-home-btn" onClick={() => navigate('/')}>
          ← Voltar para a loja
        </button>
      </div>
    </div>
  );
};
export default AdminLogin;