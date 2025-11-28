import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      const data = await api.getProduct(id);
      setProduct(data);
    } catch (error) {
      console.error('Erro ao carregar produto:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
    navigate('/cart');
  };

  if (loading) {
    return <div className="loading">Carregando...</div>;
  }
  if (!product) {
    return <div className="error">Produto não encontrado</div>;
  }

  const hasDiscount = product.discount && product.discount > 0;
  const finalPrice = hasDiscount ? product.price * (1 - product.discount / 100) : product.price;

  return (
    <div className="product-detail">
      <div className="container">
        <button className="back-btn" onClick={() => navigate('/')}>
          ← Voltar
        </button>
        <div className="product-content">
          <div className="product-image-section">
            <img src={product.image} alt={product.name} className="detail-image" />
          </div>
          <div className="product-details">
            <div className="product-badges">
              <span className="category-badge">{product.category}</span>
              {hasDiscount ? <span className="discount-badge">-{product.discount}%</span> : null}
              {product.featured ? <span className="featured-badge">⭐ Destaque</span> : null}
            </div>
            <h1 className="product-title">{product.name}</h1>
            
            <div className="product-price-section">
              {hasDiscount ? (
                <>
                  <div className="price-with-discount">
                    <span className="price-label">De:</span>
                    <span className="original-price-detail">
                      R$ {product.price.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                  <div className="price-with-discount">
                    <span className="price-label-main">Por:</span>
                    <span className="price">
                      R$ {finalPrice.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                  <div className="savings">
                    💰 Economize R$ {(product.price - finalPrice).toFixed(2).replace('.', ',')}
                  </div>
                </>
              ) : (
                <span className="price">
                  R$ {finalPrice.toFixed(2).replace('.', ',')}
                </span>
              )}
            </div>
            <p className="product-full-description">{product.description}</p>
            <div className="stock-info">
              {product.stock > 0 ? (
                <span className="in-stock">✓ {product.stock} em estoque</span>
              ) : (
                <span className="out-of-stock">✗ Produto esgotado</span>
              )}
            </div>
            <div className="quantity-section">
              <label htmlFor="quantity">Quantidade:</label>
              <div className="quantity-controls">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  -
                </button>
                <input
                  type="number"
                  id="quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  min="1"
                  max={product.stock}
                />
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                >
                  +
                </button>
              </div>
            </div>
            <button
              className="add-to-cart-large"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              {product.stock === 0 ? 'Produto Esgotado' : '🛒 Adicionar ao Carrinho'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ProductDetail;