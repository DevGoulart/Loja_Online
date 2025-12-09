import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { LoadingState, ErrorState, EmptyState } from '../components/ui';
import './MyOrders.css';

const MyOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getOrders();
      const userOrders = data.filter(order => 
        order.userId === user?.id || order.customer.email.toLowerCase() === user?.email.toLowerCase()
      ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setOrders(userOrders);
    } catch (error) {
      console.error('Erro ao carregar pedidos:', error);
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusInfo = (status) => {
    const statusMap = {
      pending: { label: 'Pendente', color: '#FFA500', icon: '⏳' },
      processing: { label: 'Processando', color: '#667eea', icon: '⚙️' },
      shipped: { label: 'Enviado', color: '#48bb78', icon: '🚚' },
      delivered: { label: 'Entregue', color: '#38a169', icon: '✅' },
      cancelled: { label: 'Cancelado', color: '#f56565', icon: '❌' }
    };
    return statusMap[status] || statusMap.pending;
  };

  const getPaymentMethodLabel = (method) => {
    const methods = {
      'credit-card': 'Cartão de Crédito',
      'debit-card': 'Cartão de Débito',
      'pix': 'PIX',
      'boleto': 'Boleto'
    };
    return methods[method] || method;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price);
  };

  if (loading) {
    return (
      <div className="my-orders-page">
        <div className="container">
          <LoadingState message="Carregando seus pedidos..." fullScreen />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-orders-page">
        <div className="container">
          <ErrorState 
            error={error} 
            onRetry={loadOrders}
            title="Erro ao carregar pedidos"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="my-orders-page">
      <div className="container">
        <div className="page-header">
          <h1>📦 Meus Pedidos</h1>
          <p>Acompanhe o status dos seus pedidos</p>
        </div>

        {orders.length === 0 ? (
          <EmptyState 
            icon="🛒"
            title="Nenhum pedido encontrado"
            message="Você ainda não fez nenhum pedido."
            action={
              <a href="/" className="btn-primary">Começar a Comprar</a>
            }
          />
        ) : (
          <div className="orders-grid">
            {orders.map(order => {
              const statusInfo = getStatusInfo(order.status);
              return (
                <div key={order.id} className="order-card">
                  <div className="order-header">
                    <div className="order-number">
                      <span className="label">Pedido</span>
                      <span className="number">#{order.id.toString().padStart(6, '0')}</span>
                    </div>
                    <div 
                      className="order-status"
                      style={{ backgroundColor: statusInfo.color + '20', color: statusInfo.color }}
                    >
                      <span className="status-icon">{statusInfo.icon}</span>
                      <span className="status-label">{statusInfo.label}</span>
                    </div>
                  </div>

                  <div className="order-date">
                    <span className="icon">📅</span>
                    <span>{formatDate(order.createdAt)}</span>
                  </div>

                  <div className="order-items">
                    <h3>Itens do Pedido</h3>
                    <div className="items-list">
                      {order.items?.map((item, index) => (
                        <div key={index} className="order-item">
                          <div className="item-info">
                            <span className="item-name">{item.name}</span>
                            <span className="item-quantity">x{item.quantity}</span>
                          </div>
                          <span className="item-price">{formatPrice(item.price)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="order-summary">
                    <div className="summary-row">
                      <span>Subtotal:</span>
                      <span>{formatPrice(order.subtotal)}</span>
                    </div>
                    {order.discount > 0 && (
                      <>
                        <div className="summary-row discount">
                          <span>Desconto {order.coupon && `(${order.coupon})`}:</span>
                          <span>-{formatPrice(order.discount)}</span>
                        </div>
                        <div className="summary-row shipping">
                          <span>Frete:</span>
                          <span className="free-shipping">Grátis</span>
                        </div>
                      </>
                    )}
                    <div className="summary-row total">
                      <span>Total:</span>
                      <span>{formatPrice(order.total)}</span>
                    </div>
                  </div>

                  <div className="order-details">
                    <div className="detail-item">
                      <span className="icon">💳</span>
                      <span>{getPaymentMethodLabel(order.paymentMethod)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="icon">📍</span>
                      <span>{order.customer.city} - {order.customer.state}</span>
                    </div>
                  </div>

                  <button 
                    className="btn-view-details"
                    onClick={() => setSelectedOrder(order)}
                  >
                    Ver Detalhes Completos
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {selectedOrder && (
          <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={() => setSelectedOrder(null)}>×</button>
              
              <div className="modal-header">
                <h2>Detalhes do Pedido #{selectedOrder.id.toString().padStart(6, '0')}</h2>
                <div 
                  className="order-status large"
                  style={{ 
                    backgroundColor: getStatusInfo(selectedOrder.status).color + '20', 
                    color: getStatusInfo(selectedOrder.status).color 
                  }}
                >
                  <span className="status-icon">{getStatusInfo(selectedOrder.status).icon}</span>
                  <span className="status-label">{getStatusInfo(selectedOrder.status).label}</span>
                </div>
              </div>

              <div className="modal-body">
                <section className="detail-section">
                  <h3>📦 Informações do Pedido</h3>
                  <div className="info-grid">
                    <div className="info-item">
                      <span className="info-label">Data do Pedido:</span>
                      <span className="info-value">{formatDate(selectedOrder.createdAt)}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Forma de Pagamento:</span>
                      <span className="info-value">{getPaymentMethodLabel(selectedOrder.paymentMethod)}</span>
                    </div>
                  </div>
                </section>

                <section className="detail-section">
                  <h3>👤 Informações de Entrega</h3>
                  <div className="info-grid">
                    <div className="info-item">
                      <span className="info-label">Nome:</span>
                      <span className="info-value">{selectedOrder.customer.name}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Email:</span>
                      <span className="info-value">{selectedOrder.customer.email}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Telefone:</span>
                      <span className="info-value">{selectedOrder.customer.phone}</span>
                    </div>
                    <div className="info-item full-width">
                      <span className="info-label">Endereço:</span>
                      <span className="info-value">
                        {selectedOrder.customer.address}, {selectedOrder.customer.city} - {selectedOrder.customer.state}, 
                        CEP: {selectedOrder.customer.zipCode}
                      </span>
                    </div>
                  </div>
                </section>

                <section className="detail-section">
                  <h3>🛍️ Itens do Pedido</h3>
                  <div className="modal-items-list">
                    {selectedOrder.items?.map((item, index) => (
                      <div key={index} className="modal-item">
                        <div className="modal-item-info">
                          <span className="modal-item-name">{item.name}</span>
                          <span className="modal-item-quantity">Quantidade: {item.quantity}</span>
                        </div>
                        <div className="modal-item-prices">
                          <span className="modal-item-unit">Unit: {formatPrice(item.price)}</span>
                          <span className="modal-item-total">{formatPrice(item.price * item.quantity)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="detail-section">
                  <h3>💰 Resumo do Pagamento</h3>
                  <div className="modal-summary">
                    <div className="summary-row">
                      <span>Subtotal:</span>
                      <span>{formatPrice(selectedOrder.subtotal)}</span>
                    </div>
                    {selectedOrder.discount > 0 && (
                      <div className="summary-row discount">
                        <span>Desconto {selectedOrder.coupon && `(${selectedOrder.coupon})`}:</span>
                        <span>-{formatPrice(selectedOrder.discount)}</span>
                      </div>
                    )}
                    <div className="summary-row">
                      <span>Frete:</span>
                      <span className="free-shipping">Grátis</span>
                    </div>
                    <div className="summary-row total">
                      <span>Total Pago:</span>
                      <span>{formatPrice(selectedOrder.total)}</span>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;
