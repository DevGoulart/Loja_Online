import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (isRegistering) {
      const result = register(formData.email, formData.password, formData.name);
      if (result.success) {
        navigate('/');
      } else {
        setError(result.error);
      }
    } else {
      const result = login(formData.email, formData.password);
      if (result.success) {
        navigate('/');
      } else {
        setError(result.error);
      }
    }
  };
  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <span className="user-icon">👤</span>
          <h1>{isRegistering ? 'Criar Conta' : 'Entrar'}</h1>
          <p>{isRegistering ? 'Preencha seus dados para criar uma conta' : 'Entre com suas credenciais'}</p>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          {isRegistering && (
            <div className="form-group">
              <label htmlFor="name">Nome Completo:</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Seu nome"
                required
              />
            </div>
          )}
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
          {error && <div className="error-message">{error}</div>}
          <button type="submit" className="login-btn">
            {isRegistering ? 'Criar Conta' : 'Entrar'}
          </button>
          <div className="toggle-form">
            <button
              type="button"
              className="toggle-btn"
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError('');
                setFormData({ email: '', password: '', name: '' });
              }}
            >
              {isRegistering
                ? 'Já tem uma conta? Entrar'
                : 'Não tem conta? Criar uma'}
            </button>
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