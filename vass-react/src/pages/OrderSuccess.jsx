import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './OrderSuccess.css';

const OrderSuccess = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div className="order-success-page">
      <div className="success-content">
        <div className="success-icon">✓</div>
        <h1>Pedido Realizado com Sucesso!</h1>
        <p className="success-message">
          Obrigado por comprar na VassCommerceV2! Seu pedido foi recebido e está sendo processado.
        </p>
        <p className="success-info">
          Você receberá um email de confirmação em breve com os detalhes do seu pedido.
        </p>
        
        <div className="success-actions">
          <button className="primary-btn" onClick={() => navigate('/')}>
            Continuar Comprando
          </button>
          {isAuthenticated() && (
            <button className="secondary-btn" onClick={() => navigate('/my-orders')}>
              Ver Meus Pedidos
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
export default OrderSuccess;