import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { EmptyState, Button } from '../components/ui';
import './Cart.css';

const Cart = () => {
  const navigate = useNavigate();
  const { cart, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();
  
  if (!cart || cart.length === 0) {
    return (
      <div className="empty-cart">
        <EmptyState 
          icon="🛒"
          title="Seu carrinho está vazio"
          message="Adicione produtos para começar suas compras"
          action={
            <Button variant="primary" onClick={() => navigate('/')}>
              Continuar Comprando
            </Button>
          }
        />
      </div>
    );
  }
  return (
    <div className="cart-page">
      <div className="container">
        <div className="cart-header">
          <h1>Meu Carrinho</h1>
          <button className="clear-cart-btn" onClick={clearCart}>
            Limpar Carrinho
          </button>
        </div>
        <div className="cart-content">
          <div className="cart-items">
            {cart.map(item => (
              <div key={item.id} className="cart-item">
                <img src={item.image} alt={item.name} className="cart-item-image" />
                
                <div className="cart-item-details">
                  <h3 className="cart-item-name">{item.name}</h3>
                  <p className="cart-item-category">{item.category}</p>
                  <div className="cart-item-price">
                    {item.discount && item.discount > 0 ? (
                      <>
                        <span className="original-price-cart">
                          R$ {item.price.toFixed(2).replace('.', ',')}
                        </span>
                        <span className="discounted-price-cart">
                          R$ {(item.price * (1 - item.discount / 100)).toFixed(2).replace('.', ',')}
                        </span>
                        <span className="discount-badge-cart">-{item.discount}%</span>
                      </>
                    ) : (
                      <span>R$ {item.price.toFixed(2).replace('.', ',')}</span>
                    )}
                  </div>
                </div>
                <div className="cart-item-actions">
                  <div className="quantity-controls">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>
                    <span className="quantity">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                    >
                      +
                    </button>
                  </div>
                  <div className="cart-item-total">
                    R$ {((item.discount && item.discount > 0 
                      ? item.price * (1 - item.discount / 100) 
                      : item.price) * item.quantity).toFixed(2).replace('.', ',')}
                  </div>
                  <button
                    className="remove-btn"
                    onClick={() => removeFromCart(item.id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="cart-summary">
            <h2>Resumo do Pedido</h2>
            
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>R$ {getCartTotal().toFixed(2).replace('.', ',')}</span>
            </div>
            
            <div className="summary-row">
              <span>Frete:</span>
              <span className="free-shipping">Grátis</span>
            </div>
            
            <div className="summary-divider"></div>
            
            <div className="summary-row total">
              <span>Total:</span>
              <span>R$ {getCartTotal().toFixed(2).replace('.', ',')}</span>
            </div>
            <button
              className="checkout-btn"
              onClick={() => navigate('/checkout')}
            >
              Finalizar Compra
            </button>
            <button
              className="continue-shopping-btn"
              onClick={() => navigate('/')}
            >
              Continuar Comprando
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Cart;