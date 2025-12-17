import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './ProductCard.css';

const ProductCard = memo(({ product }) => {
  const { addToCart } = useCart();
  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product);
  };
  const discount = Number(product.discount) || 0;
  const hasDiscount = discount > 0;
  const price = Number(product.price) || 0;
  const finalPrice = hasDiscount ? price * (1 - discount / 100) : price;
  return (
    <Link to={`/product/${product.id}`} className="product-card">
      <div className="product-image-container">
        <img src={product.image} alt={product.name} className="product-image" loading="lazy" />
        {hasDiscount ? (
          <span className="discount-badge">-{discount}%</span>
        ) : null}
        {product.stock === 0 ? (
          <span className="out-of-stock-badge">Esgotado</span>
        ) : product.stock < 5 && product.stock > 0 ? (
          <span className="low-stock-badge">Últimas unidades</span>
        ) : product.featured ? (
          <span className="featured-badge">Destaque</span>
        ) : null}
      </div>
      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-category">{product.category}</p>
        <p className="product-description">{product.description}</p>
        <div className="product-footer">
          <div className="product-price">
            {hasDiscount ? (
              <span className="original-price">
                R$ {price.toFixed(2).replace('.', ',')}
              </span>
            ) : null}
            <span className={hasDiscount ? 'discounted-price' : ''}>
              R$ {finalPrice.toFixed(2).replace('.', ',')}
            </span>
          </div>
          <button
            className="add-to-cart-btn"
            onClick={handleAddToCart}
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? 'Esgotado' : 'Adicionar'}
          </button>
        </div>
      </div>
    </Link>
  );
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;