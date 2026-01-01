import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import './Checkout.css';

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, getCartTotal, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    paymentMethod: 'credit-card'
  });

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }
    
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || ''
      }));
    }
  }, [user, isAuthenticated]);

  const AVAILABLE_COUPONS = {
    'VASS10': { discount: 10, type: 'percentage', description: '10% de desconto' },
    'VASS20': { discount: 20, type: 'percentage', description: '20% de desconto' },
    'PRIMEIRA50': { discount: 50, type: 'fixed', description: 'R$ 50 de desconto' },
    'BEMVINDO': { discount: 15, type: 'percentage', description: '15% de desconto' }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'phone') {
      const numbers = value.replace(/\D/g, '');
      
      let formatted = numbers;
      if (numbers.length > 0) {
        formatted = '(' + numbers.substring(0, 2);
      }
      if (numbers.length > 2) {
        formatted += ') ' + numbers.substring(2, 7);
      }
      if (numbers.length > 7) {
        formatted += '-' + numbers.substring(7, 11);
      }
      
      setFormData({
        ...formData,
        [name]: formatted
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleApplyCoupon = async () => {
    setCouponError('');
    setCouponLoading(true);
    
    try {
      const coupon = await api.getCoupon(couponCode.toUpperCase());
      
      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        setCouponError('Este cupom atingiu o limite de uso');
        setAppliedCoupon(null);
        setCouponLoading(false);
        return;
      }
      
      setAppliedCoupon(coupon);
      setCouponError('');
    } catch (_error) {
      setCouponError('Cupom inválido ou inativo');
      setAppliedCoupon(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError('');
  };

  const calculateDiscount = () => {
    if (!appliedCoupon) return 0;
    
    const subtotal = getCartTotal();
    if (appliedCoupon.type === 'percentage') {
      return subtotal * (appliedCoupon.discount / 100);
    } else {
      return Math.min(appliedCoupon.discount, subtotal);
    }
  };

  const getFinalTotal = () => {
    return getCartTotal() - calculateDiscount();
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const order = {
        userId: user.id,
        customer: {
          ...formData,
          name: user.name,
          email: user.email
        },
        items: cart.map(item => {
          const discount = Number(item.discount) || 0;
          const finalPrice = discount > 0 ? item.price * (1 - discount / 100) : item.price;
          return {
            productId: item.id,
            productName: item.name,
            name: item.name, // Manter para compatibilidade
            price: finalPrice,
            quantity: item.quantity
          };
        }),
        subtotal: getCartTotal(),
        discount: calculateDiscount(),
        coupon: appliedCoupon?.code || null,
        total: getFinalTotal(),
        paymentMethod: formData.paymentMethod
      };
      
      const response = await api.createOrder(order);
      
      clearCart();
      navigate('/order-success');
    } catch (_error) {
      const errorMessage = _error.message || 'Erro ao processar pedido. Tente novamente.';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (cart.length === 0) {
      navigate('/');
    }
  }, [cart.length, navigate]);
  
  if (cart.length === 0) {
    return null;
  }
  return (
    <div className="checkout-page">
      <div className="container">
        <h1>Finalizar Compra</h1>
        <div className="checkout-content">
          <form className="checkout-form" onSubmit={handleSubmit}>
            <section className="form-section">
              <h2>📋 Informações Pessoais</h2>
              
              <div className="form-group">
                <label htmlFor="name">Nome Completo *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="email">Email *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Telefone *</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="(00) 00000-0000"
                    maxLength="15"
                    required
                  />
                </div>
              </div>
            </section>
            <section className="form-section">
              <h2>📍 Endereço de Entrega</h2>
              
              <div className="form-group">
                <label htmlFor="address">Endereço *</label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="city">Cidade *</label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="state">Estado *</label>
                  <input
                    type="text"
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="zipCode">CEP *</label>
                  <input
                    type="text"
                    id="zipCode"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </section>
            <section className="form-section">
              <h2>💳 Forma de Pagamento</h2>
              
              <div className="payment-methods">
                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="credit-card"
                    checked={formData.paymentMethod === 'credit-card'}
                    onChange={handleChange}
                  />
                  <div className="payment-content">
                    <div className="payment-icon">
                      <svg width="32" height="24" viewBox="0 0 32 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="1" y="1" width="30" height="22" rx="3" stroke="currentColor" strokeWidth="2" fill="none"/>
                        <rect x="1" y="6" width="30" height="4" fill="currentColor"/>
                        <rect x="4" y="14" width="8" height="4" rx="1" fill="currentColor"/>
                      </svg>
                    </div>
                    <div className="payment-info">
                      <span className="payment-name">Cartão de Crédito</span>
                      <span className="payment-desc">Parcelamento em até 12x</span>
                    </div>
                  </div>
                </label>
                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="debit-card"
                    checked={formData.paymentMethod === 'debit-card'}
                    onChange={handleChange}
                  />
                  <div className="payment-content">
                    <div className="payment-icon">
                      <svg width="32" height="24" viewBox="0 0 32 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="1" y="1" width="30" height="22" rx="3" stroke="currentColor" strokeWidth="2" fill="none"/>
                        <rect x="1" y="6" width="30" height="4" fill="currentColor"/>
                        <circle cx="8" cy="16" r="2" fill="currentColor"/>
                      </svg>
                    </div>
                    <div className="payment-info">
                      <span className="payment-name">Cartão de Débito</span>
                      <span className="payment-desc">Débito em conta</span>
                    </div>
                  </div>
                </label>
                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="pix"
                    checked={formData.paymentMethod === 'pix'}
                    onChange={handleChange}
                  />
                  <div className="payment-content">
                    <div className="payment-icon pix-icon">
                      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M16 2L22 8L26 4L30 8L24 14L30 20L26 24L22 20L16 26L10 20L6 24L2 20L8 14L2 8L6 4L10 8L16 2Z" fill="#32BCAD" stroke="#32BCAD" strokeWidth="1.5" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <div className="payment-info">
                      <span className="payment-name">PIX</span>
                      <span className="payment-desc">Aprovação instantânea</span>
                    </div>
                  </div>
                </label>
                <label className="payment-option">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="boleto"
                    checked={formData.paymentMethod === 'boleto'}
                    onChange={handleChange}
                  />
                  <div className="payment-content">
                    <div className="payment-icon">
                      <svg width="28" height="32" viewBox="0 0 28 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="1" y="1" width="26" height="30" rx="2" stroke="currentColor" strokeWidth="2" fill="none"/>
                        <rect x="4" y="6" width="2" height="8" fill="currentColor"/>
                        <rect x="8" y="6" width="3" height="8" fill="currentColor"/>
                        <rect x="13" y="6" width="2" height="8" fill="currentColor"/>
                        <rect x="17" y="6" width="1" height="8" fill="currentColor"/>
                        <rect x="20" y="6" width="4" height="8" fill="currentColor"/>
                        <line x1="4" y1="18" x2="24" y2="18" stroke="currentColor" strokeWidth="1.5"/>
                        <line x1="4" y1="22" x2="24" y2="22" stroke="currentColor" strokeWidth="1.5"/>
                        <line x1="4" y1="26" x2="16" y2="26" stroke="currentColor" strokeWidth="1.5"/>
                      </svg>
                    </div>
                    <div className="payment-info">
                      <span className="payment-name">Boleto</span>
                      <span className="payment-desc">Vencimento em 3 dias</span>
                    </div>
                  </div>
                </label>
              </div>
            </section>
            <button type="submit" className="place-order-btn" disabled={loading}>
              {loading ? 'Processando...' : '✓ Confirmar Pedido'}
            </button>
          </form>
          <div className="order-summary">
            <h2>Resumo do Pedido</h2>
            
            <div className="summary-items">
              {cart.map(item => {
                const discount = Number(item.discount) || 0;
                const finalPrice = discount > 0 ? item.price * (1 - discount / 100) : item.price;
                return (
                  <div key={item.id} className="summary-item">
                    <div className="summary-item-info">
                      <span className="summary-item-name">{item.name}</span>
                      <span className="summary-item-qty">x{item.quantity}</span>
                      {discount > 0 && (
                        <span className="summary-item-discount">-{discount}%</span>
                      )}
                    </div>
                    <span className="summary-item-price">
                      R$ {(finalPrice * item.quantity).toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="summary-divider"></div>
            
            <div className="coupon-section">
              <h3>Cupom de Desconto</h3>
              {!appliedCoupon ? (
                <div className="coupon-input-group">
                  <input
                    type="text"
                    placeholder="Digite seu cupom"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    className="coupon-input"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="apply-coupon-btn"
                    disabled={!couponCode || couponLoading}
                  >
                    {couponLoading ? 'Verificando...' : 'Aplicar'}
                  </button>
                </div>
              ) : (
                <div className="applied-coupon">
                  <div className="coupon-info">
                    <span className="coupon-code">🎟️ {appliedCoupon.code}</span>
                    <span className="coupon-desc">{appliedCoupon.description}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="remove-coupon-btn"
                  >
                    ✕
                  </button>
                </div>
              )}
              {couponError && <span className="coupon-error">{couponError}</span>}
            </div>
            
            <div className="summary-divider"></div>
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>R$ {getCartTotal().toFixed(2).replace('.', ',')}</span>
            </div>
            {appliedCoupon && (
              <div className="summary-row discount">
                <span>Desconto ({appliedCoupon.code}):</span>
                <span className="discount-value">-R$ {calculateDiscount().toFixed(2).replace('.', ',')}</span>
              </div>
            )}
            <div className="summary-row">
              <span>Frete:</span>
              <span className="free">Grátis</span>
            </div>
            <div className="summary-divider"></div>
            <div className="summary-row total">
              <span>Total:</span>
              <span>R$ {getFinalTotal().toFixed(2).replace('.', ',')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Checkout;