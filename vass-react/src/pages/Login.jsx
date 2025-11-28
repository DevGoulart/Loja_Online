import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const successMessage = location.state?.message;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      setError('Por favor, preencha todos os campos');
      return;
    }

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      navigate('/', {
        state: { message: `Bem-vindo de volta, ${result.user.name}!` }
      });
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <span className="user-icon">👤</span>
          <h1>Entrar</h1>
          <p>Entre com suas credenciais para acessar sua conta</p>
        </div>

        {successMessage && (
          <div className="success-message">{successMessage}</div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="seu@email.com"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Senha:</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Sua senha"
              required
            />
          </div>

          <div className="forgot-password-link">
            <Link to="/forgot-password">Esqueceu sua senha?</Link>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button 
            type="submit" 
            className="login-btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Entrando...
              </>
            ) : (
              'Entrar'
            )}
          </button>

          <div className="register-section">
            <p>Não tem uma conta?</p>
            <Link to="/register" className="register-link">
              Criar conta grátis
            </Link>
          </div>

          <div className="demo-credentials">
            <p><strong>👨‍💼 Contas de Teste:</strong></p>
            <div className="credential-box">
              <p><strong>Admin:</strong></p>
              <p>Email: <code>admin@vasscommercev2.com</code></p>
              <p>Senha: <code>admin123</code></p>
            </div>
            <div className="credential-box">
              <p><strong>Cliente:</strong></p>
              <p>Email: <code>cliente@email.com</code></p>
              <p>Senha: <code>123456</code></p>
            </div>
          </div>
        </form>
        <Link to="/" className="back-home-link">
          ← Voltar para a loja
        </Link>
      </div>
    </div>
  );
};
export default Login;