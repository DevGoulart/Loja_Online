import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './ForgotPassword.css';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: Email, 2: Código, 3: Nova senha
  const [formData, setFormData] = useState({
    email: '',
    code: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [resetToken, setResetToken] = useState('');
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [devCode, setDevCode] = useState(''); // Para desenvolvimento
  
  const { forgotPassword, verifyResetCode, resetPassword, loading } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmitEmail = async (e) => {
    e.preventDefault();
    
    if (!formData.email) {
      setErrors({ email: 'Email é obrigatório' });
      return;
    }

    const result = await forgotPassword(formData.email);
    
    if (result.success) {
      setStep(2);
      setSuccessMessage('Código de recuperação enviado para seu email!');
      // Para desenvolvimento - remover em produção
      if (result.resetCode) {
        setDevCode(result.resetCode);
      }
    } else {
      setErrors({ general: result.error || 'Erro ao enviar código' });
    }
  };

  const handleSubmitCode = async (e) => {
    e.preventDefault();
    
    if (!formData.code) {
      setErrors({ code: 'Código é obrigatório' });
      return;
    }

    if (formData.code.length !== 6) {
      setErrors({ code: 'Código deve ter 6 dígitos' });
      return;
    }

    const result = await verifyResetCode(formData.email, formData.code);
    
    if (result.success) {
      setResetToken(result.token);
      setStep(3);
      setSuccessMessage('Código verificado! Agora defina sua nova senha.');
    } else {
      setErrors({ general: result.error || 'Código inválido' });
    }
  };

  const handleSubmitPassword = async (e) => {
    e.preventDefault();
    
    const newErrors = {};
    
    if (!formData.newPassword) {
      newErrors.newPassword = 'Nova senha é obrigatória';
    } else if (formData.newPassword.length < 6) {
      newErrors.newPassword = 'Senha deve ter pelo menos 6 caracteres';
    }

    if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Senhas não coincidem';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const result = await resetPassword(formData.email, resetToken, formData.newPassword);
    
    if (result.success) {
      setSuccessMessage('Senha alterada com sucesso!');
      setTimeout(() => {
        navigate('/login', { 
          state: { message: 'Senha alterada com sucesso! Faça login com sua nova senha.' }
        });
      }, 2000);
    } else {
      setErrors({ general: result.error || 'Erro ao redefinir senha' });
    }
  };

  return (
    <div className="forgot-password-page">
      <div className="forgot-password-container">
        <div className="forgot-password-header">
          <span className="lock-icon">🔐</span>
          <h1>Recuperar Senha</h1>
          <p>
            {step === 1 && 'Digite seu email para receber o código de recuperação'}
            {step === 2 && 'Digite o código de 6 dígitos enviado para seu email'}
            {step === 3 && 'Defina sua nova senha'}
          </p>
        </div>

        {/* Passo 1: Email */}
        {step === 1 && (
          <form onSubmit={handleSubmitEmail} className="forgot-password-form">
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="seu@email.com"
                className={errors.email ? 'error' : ''}
                autoFocus
              />
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>

            {errors.general && (
              <div className="error-message">{errors.general}</div>
            )}

            <button 
              type="submit" 
              className="submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="loading-spinner"></span>
                  Enviando...
                </>
              ) : (
                'Enviar Código'
              )}
            </button>

            <div className="back-link">
              <Link to="/login">← Voltar para o login</Link>
            </div>
          </form>
        )}

        {/* Passo 2: Código */}
        {step === 2 && (
          <form onSubmit={handleSubmitCode} className="forgot-password-form">
            {successMessage && (
              <div className="success-message">{successMessage}</div>
            )}

            {devCode && (
              <div className="dev-code">
                <strong>Código (DEV):</strong> {devCode}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="code">Código de 6 dígitos</label>
              <input
                type="text"
                id="code"
                name="code"
                value={formData.code}
                onChange={handleChange}
                placeholder="000000"
                className={errors.code ? 'error' : ''}
                maxLength="6"
                autoFocus
              />
              {errors.code && <span className="error-text">{errors.code}</span>}
            </div>

            {errors.general && (
              <div className="error-message">{errors.general}</div>
            )}

            <button 
              type="submit" 
              className="submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="loading-spinner"></span>
                  Verificando...
                </>
              ) : (
                'Verificar Código'
              )}
            </button>

            <div className="back-link">
              <button type="button" onClick={() => setStep(1)}>
                ← Voltar
              </button>
            </div>
          </form>
        )}

        {/* Passo 3: Nova Senha */}
        {step === 3 && (
          <form onSubmit={handleSubmitPassword} className="forgot-password-form">
            {successMessage && (
              <div className="success-message">{successMessage}</div>
            )}

            <div className="form-group">
              <label htmlFor="newPassword">Nova Senha</label>
              <input
                type="password"
                id="newPassword"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="Mínimo 6 caracteres"
                className={errors.newPassword ? 'error' : ''}
                autoFocus
              />
              {errors.newPassword && <span className="error-text">{errors.newPassword}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirmar Nova Senha</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirme sua senha"
                className={errors.confirmPassword ? 'error' : ''}
              />
              {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
            </div>

            {errors.general && (
              <div className="error-message">{errors.general}</div>
            )}

            <button 
              type="submit" 
              className="submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="loading-spinner"></span>
                  Alterando...
                </>
              ) : (
                'Alterar Senha'
              )}
            </button>
          </form>
        )}

        <Link to="/" className="back-home-link">
          ← Voltar para a loja
        </Link>
      </div>
    </div>
  );
};

export default ForgotPassword;