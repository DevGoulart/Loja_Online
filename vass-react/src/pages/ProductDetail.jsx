import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { LoadingState, ErrorState } from '../components/ui';
import Modal from '../components/Modal';
import './ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedMedia, setSelectedMedia] = useState(0);
  const [showZoom, setShowZoom] = useState(false);
  const [isZoomingOut, setIsZoomingOut] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [isChangingMedia, setIsChangingMedia] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 0, comment: '' });
  const [hoveredRating, setHoveredRating] = useState(0);
  const [modal, setModal] = useState({ isOpen: false, title: '', message: '', onConfirm: null });

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getProduct(id);
      
      const ensureArray = (value) => {
        if (Array.isArray(value)) return value;
        if (value && typeof value === 'object') return Object.values(value);
        return [];
      };
      
      const processedProduct = {
        ...data,
        images: ensureArray(data.images),
        videos: ensureArray(data.videos)
      };
      
      setProduct(processedProduct);
      loadRelatedProducts(processedProduct.category);
      loadReviews();
    } catch (error) {
      console.error('Erro ao carregar produto:', error);
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  const loadRelatedProducts = async (category) => {
    try {
      const allProducts = await api.getProducts();
      const related = allProducts
        .filter(p => p.category === category && p.id !== parseInt(id))
        .slice(0, 4);
      setRelatedProducts(related);
    } catch (error) {
      console.error('Erro ao carregar produtos relacionados:', error);
    }
  };

  const loadReviews = () => {
    const savedReviews = localStorage.getItem(`reviews_${id}`);
    if (savedReviews) {
      setReviews(JSON.parse(savedReviews));
    }
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    
    if (!user) {
      setModal({
        isOpen: true,
        title: '⚠️ Autenticação Necessária',
        message: 'Você precisa estar logado para deixar uma avaliação!',
        onConfirm: () => {
          setModal({ isOpen: false, title: '', message: '', onConfirm: null });
          navigate('/login');
        }
      });
      return;
    }

    const userAlreadyReviewed = reviews.some(review => review.userId === user.id);
    if (userAlreadyReviewed) {
      setModal({
        isOpen: true,
        title: '⚠️ Avaliação Já Enviada',
        message: 'Você já avaliou este produto. Cada usuário pode fazer apenas uma avaliação por produto.',
        onConfirm: null
      });
      return;
    }
    
    if (!newReview.comment.trim() || newReview.rating === 0) {
      setModal({
        isOpen: true,
        title: '⚠️ Campos Obrigatórios',
        message: 'Por favor, preencha todos os campos e selecione uma avaliação',
        onConfirm: null
      });
      return;
    }

    const review = {
      id: Date.now(),
      userId: user.id,
      author: user.name,
      ...newReview,
      date: new Date().toISOString()
    };

    const updatedReviews = [review, ...reviews];
    setReviews(updatedReviews);
    localStorage.setItem(`reviews_${id}`, JSON.stringify(updatedReviews));
    setNewReview({ rating: 0, comment: '' });
    setHoveredRating(0);
    
    setModal({
      isOpen: true,
      title: '✅ Sucesso!',
      message: 'Sua avaliação foi publicada com sucesso!',
      onConfirm: null
    });
  };

  const getAverageRating = () => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <span key={index} className={index < rating ? 'star filled' : 'star'}>
        ★
      </span>
    ));
  };

  const handleAddToCart = () => {
    if (!user) {
      setModal({
        isOpen: true,
        title: '⚠️ Autenticação Necessária',
        message: 'Você precisa estar logado para adicionar produtos ao carrinho!',
        onConfirm: () => {
          setModal({ isOpen: false, title: '', message: '', onConfirm: null });
          navigate('/login');
        }
      });
      return;
    }
    addToCart(product, quantity);
    navigate('/cart');
  };

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPosition({ x, y });
  };

  const handleZoomIn = () => {
    setIsZoomingOut(false);
    setShowZoom(true);
  };

  const handleZoomOut = () => {
    setIsZoomingOut(true);
    setTimeout(() => {
      setShowZoom(false);
      setIsZoomingOut(false);
    }, 200);
  };

  const handleMediaChange = (index) => {
    if (index === selectedMedia) return;
    setIsChangingMedia(true);
    setTimeout(() => {
      setSelectedMedia(index);
      setTimeout(() => {
        setIsChangingMedia(false);
      }, 50);
    }, 150);
  };

  const getYouTubeEmbedUrl = (url) => {
    if (!url) return null;
    
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/,
      /youtube\.com\/embed\/([^&\s]+)/
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return `https://www.youtube.com/embed/${match[1]}`;
      }
    }
    
    return url;
  };

  const isYouTubeUrl = (url) => {
    return url && (url.includes('youtube.com') || url.includes('youtu.be'));
  };

  if (loading) {
    return <LoadingState message="Carregando produto..." />;
  }
  
  if (error) {
    return (
      <ErrorState 
        error={error} 
        onRetry={loadProduct}
        title="Erro ao carregar produto"
      />
    );
  }
  
  if (!product) {
    return (
      <ErrorState 
        title="Produto não encontrado"
        message="O produto que você está procurando não existe ou foi removido."
        onRetry={() => navigate('/')}
      />
    );
  }

  const hasDiscount = product.discount && product.discount > 0;
  const finalPrice = hasDiscount ? product.price * (1 - product.discount / 100) : product.price;

  const productMedia = [];
  
  if (product.image) {
    productMedia.push({ type: 'image', url: product.image });
  }
  
  if (product.images && Array.isArray(product.images)) {
    product.images.forEach(img => {
      productMedia.push({ type: 'image', url: img });
    });
  }
  
  if (product.videos && Array.isArray(product.videos)) {
    product.videos.forEach(video => {
      productMedia.push({ type: 'video', url: video });
    });
  }

  const currentMedia = productMedia[selectedMedia] || productMedia[0];

  return (
    <div className="product-detail">
      <div className="container">
        <button className="back-btn" onClick={() => navigate('/')}>
          ← Voltar
        </button>
        <div className="product-content">
          <div className="product-image-section">
            <div 
              className="image-container"
              onMouseEnter={() => currentMedia?.type === 'image' && handleZoomIn()}
              onMouseLeave={() => currentMedia?.type === 'image' && handleZoomOut()}
              onMouseMove={handleMouseMove}
            >
              {currentMedia?.type === 'image' ? (
                <img 
                  key={selectedMedia}
                  src={currentMedia.url} 
                  alt={product.name} 
                  className={`detail-image ${!isChangingMedia ? 'fade-in' : ''}`}
                  loading={selectedMedia === 0 ? 'eager' : 'lazy'}
                />
              ) : currentMedia?.type === 'video' ? (
                isYouTubeUrl(currentMedia.url) ? (
                  <iframe
                    key={selectedMedia}
                    src={getYouTubeEmbedUrl(currentMedia.url)}
                    className={`detail-video ${!isChangingMedia ? 'fade-in' : ''}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title="Vídeo do produto"
                  />
                ) : (
                  <video 
                    key={selectedMedia}
                    src={currentMedia.url} 
                    controls 
                    className={`detail-video ${!isChangingMedia ? 'fade-in' : ''}`}
                    onPlay={() => handleZoomOut()}
                  >
                    Seu navegador não suporta vídeos.
                  </video>
                )
              ) : null}
              {showZoom && currentMedia?.type === 'image' && (
                <div 
                  className={`zoom-lens ${isZoomingOut ? 'zoom-out' : ''}`}
                  style={{
                    left: `${zoomPosition.x}%`,
                    top: `${zoomPosition.y}%`,
                  }}
                />
              )}
            </div>
            
            {productMedia.length > 1 && (
              <div className="media-thumbnails">
                {productMedia.map((media, index) => (
                  <button
                    key={index}
                    className={`thumbnail ${selectedMedia === index ? 'active' : ''}`}
                    onClick={() => handleMediaChange(index)}
                  >
                    {media.type === 'image' ? (
                      <img src={media.url} alt={`${product.name} ${index + 1}`} loading="lazy" />
                    ) : (
                      <div className="video-thumbnail">
                        <span className="play-icon">▶</span>
                        <video src={media.url} />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
            
            {showZoom && currentMedia?.type === 'image' && (
              <div 
                className={`zoom-result ${isZoomingOut ? 'zoom-out' : ''}`}
                style={{
                  backgroundImage: `url(${currentMedia.url})`,
                  backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
                }}
              />
            )}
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

        <div className="reviews-section">
          <div className="reviews-header">
            <h2>Avaliações e Comentários</h2>
            {reviews.length > 0 && (
              <div className="rating-summary">
                <span className="average-rating">{getAverageRating()}</span>
                <div className="stars-display">{renderStars(Math.round(getAverageRating()))}</div>
                <span className="reviews-count">({reviews.length} avaliações)</span>
              </div>
            )}
          </div>

          {user && reviews.some(review => review.userId === user.id) ? (
            <div className="review-form" style={{ textAlign: 'center', padding: '2rem' }}>
              <h3>✅ Você já avaliou este produto</h3>
              <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                Cada usuário pode fazer apenas uma avaliação por produto.
              </p>
            </div>
          ) : (
            <form className="review-form" onSubmit={handleSubmitReview}>
              <h3>Deixe sua avaliação</h3>
              {user && (
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                  Avaliando como: <strong style={{ color: 'var(--text-primary)' }}>{user.name}</strong>
                </p>
              )}
              <div className="form-group">
                <label>Avaliação:</label>
                <div 
                  className="rating-input"
                  onMouseLeave={() => setHoveredRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className="star-btn"
                      data-active={star <= (hoveredRating || newReview.rating)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onClick={() => setNewReview({ ...newReview, rating: star })}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Comentário:</label>
                <textarea
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  placeholder="Compartilhe sua experiência com o produto..."
                  rows="4"
                  required
                />
              </div>
              <button type="submit" className="submit-review-btn">
                Publicar Avaliação
              </button>
            </form>
          )}

          <div className="reviews-list">
            {reviews.length === 0 ? (
              <p className="no-reviews">Seja o primeiro a avaliar este produto!</p>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="review-card">
                  <div className="review-header">
                    <div className="review-author">
                      <span className="author-avatar">👤</span>
                      <div>
                        <strong>{review.author}</strong>
                        <div className="review-stars">{renderStars(review.rating)}</div>
                      </div>
                    </div>
                    <span className="review-date">
                      {new Date(review.date).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                  <p className="review-comment">{review.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <div className="related-products-section">
            <h2>Produtos Relacionados</h2>
            <div className="related-products-grid">
              {relatedProducts.map((relatedProduct) => {
                const hasDiscount = relatedProduct.discount && relatedProduct.discount > 0;
                const finalPrice = hasDiscount 
                  ? relatedProduct.price * (1 - relatedProduct.discount / 100) 
                  : relatedProduct.price;
                
                return (
                  <div 
                    key={relatedProduct.id} 
                    className="related-product-card"
                    onClick={() => navigate(`/product/${relatedProduct.id}`)}
                  >
                    <div className="related-product-image">
                      <img src={relatedProduct.image} alt={relatedProduct.name} />
                      {hasDiscount && (
                        <span className="discount-badge">-{relatedProduct.discount}%</span>
                      )}
                    </div>
                    <div className="related-product-info">
                      <h3>{relatedProduct.name}</h3>
                      <div className="related-product-price">
                        {hasDiscount && (
                          <span className="original-price">
                            R$ {relatedProduct.price.toFixed(2)}
                          </span>
                        )}
                        <span className="current-price">
                          R$ {finalPrice.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={modal.isOpen}
        onClose={() => setModal({ isOpen: false, title: '', message: '', onConfirm: null })}
        title={modal.title}
        message={modal.message}
        onConfirm={modal.onConfirm}
      />
    </div>
  );
};
export default ProductDetail;