import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { LoadingState, ErrorState } from '../components/ui';
import Modal from '../components/Modal';
import './Admin.css';

const Admin = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: null });
  const [urlModal, setUrlModal] = useState({ isOpen: false, type: '', title: '', inputValue: '' });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    images: [],
    videos: [],
    category: '',
    stock: '',
    featured: false,
    discount: 0
  });

  const [couponFormData, setCouponFormData] = useState({
    code: '',
    type: 'percentage',
    discount: '',
    description: '',
    usageLimit: '',
    usedCount: 0,
    active: true
  });

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === 'products') {
        const data = await api.getProducts();
        setProducts(data);
      } else if (activeTab === 'orders') {
        const data = await api.getOrders();
        const ordersArray = Array.isArray(data) ? data : [];
        setOrders(ordersArray.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      } else if (activeTab === 'coupons') {
        const data = await api.getCoupons();
        setCoupons(data || []);
      } else if (activeTab === 'reviews') {
        loadAllReviews();
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  const loadAllReviews = async () => {
    try {
      const allProducts = await api.getProducts();
      const allReviews = [];
      
      allProducts.forEach(product => {
        const productReviews = JSON.parse(localStorage.getItem(`reviews_${product.id}`) || '[]');
        productReviews.forEach(review => {
          allReviews.push({
            ...review,
            productId: product.id,
            productName: product.name
          });
        });
      });
      
      setReviews(allReviews.sort((a, b) => new Date(b.date) - new Date(a.date)));
    } catch (error) {
      console.error('Erro ao carregar avaliações:', error);
    }
  };

  const handleFormChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value
    });
  };

  const handleAddImage = () => {
    setUrlModal({
      isOpen: true,
      type: 'image',
      title: 'Adicionar Imagem',
      inputValue: ''
    });
  };

  const handleRemoveImage = (index) => {
    setFormData({
      ...formData,
      images: formData.images.filter((_, i) => i !== index)
    });
  };

  const handleAddVideo = () => {
    setUrlModal({
      isOpen: true,
      type: 'video',
      title: 'Adicionar Vídeo',
      inputValue: ''
    });
  };

  const handleRemoveVideo = (index) => {
    setFormData({
      ...formData,
      videos: formData.videos.filter((_, i) => i !== index)
    });
  };

  const handleUrlModalConfirm = () => {
    const url = urlModal.inputValue.trim();
    
    if (!url) {
      alert('Por favor, insira uma URL válida.');
      return;
    }

    if (urlModal.type === 'image') {
      setFormData({
        ...formData,
        images: [...(formData.images || []), url]
      });
    } else if (urlModal.type === 'video') {
      setFormData({
        ...formData,
        videos: [...(formData.videos || []), url]
      });
    }

    setUrlModal({ isOpen: false, type: '', title: '', inputValue: '' });
  };
  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    
    try {
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        discount: parseFloat(formData.discount) || 0,
        images: Array.isArray(formData.images) ? formData.images : [],
        videos: Array.isArray(formData.videos) ? formData.videos : []
      };
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, productData);
      } else {
        await api.createProduct(productData);
      }
      setShowProductForm(false);
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        image: '',
        images: [],
        videos: [],
        category: '',
        stock: '',
        featured: false,
        discount: 0
      });
      loadData();
    } catch (error) {
      console.error('Erro ao salvar produto:', error);
      alert('Erro ao salvar produto');
    }
  };
  const handleEditProduct = (product) => {
    setEditingProduct(product);

    const ensureArray = (value) => {
      if (Array.isArray(value)) return value;
      if (value && typeof value === 'object') return Object.values(value);
      return [];
    };
    
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      images: ensureArray(product.images),
      videos: ensureArray(product.videos),
      category: product.category,
      stock: product.stock,
      featured: product.featured || false,
      discount: product.discount || 0
    });
    setShowProductForm(true);
  };
  const handleDeleteProduct = async (id) => {
    setConfirmModal({
      isOpen: true,
      title: '⚠️ Confirmar Exclusão',
      message: 'Tem certeza que deseja deletar este produto? Esta ação não pode ser desfeita.',
      onConfirm: async () => {
        try {
          await api.deleteProduct(id);
          loadData();
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: null });
        } catch (error) {
          console.error('Erro ao deletar produto:', error);
          alert('Erro ao deletar produto');
        }
      }
    });
  };
  
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.updateOrder(orderId, { status: newStatus });
      loadData();
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      alert('Erro ao atualizar status do pedido');
    }
  };

  const handleDeleteOrder = async (orderId) => {
    setConfirmModal({
      isOpen: true,
      title: '⚠️ Confirmar Exclusão',
      message: 'Tem certeza que deseja deletar este pedido? Esta ação não pode ser desfeita.',
      onConfirm: async () => {
        try {
          await api.deleteOrder(orderId);
          loadData();
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: null });
        } catch (error) {
          console.error('Erro ao deletar pedido:', error);
          alert('Erro ao deletar pedido');
        }
      }
    });
  };

  const handleDeleteReview = async (productId, reviewId) => {
    setConfirmModal({
      isOpen: true,
      title: '⚠️ Confirmar Exclusão',
      message: 'Tem certeza que deseja deletar esta avaliação?',
      onConfirm: async () => {
        try {
          const reviews = JSON.parse(localStorage.getItem(`reviews_${productId}`) || '[]');
          const updatedReviews = reviews.filter(review => review.id !== reviewId);
          localStorage.setItem(`reviews_${productId}`, JSON.stringify(updatedReviews));
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: null });
          loadData();
        } catch (error) {
          console.error('Erro ao deletar avaliação:', error);
          alert('Erro ao deletar avaliação');
        }
      }
    });
  };

  const handleCouponFormChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setCouponFormData({
      ...couponFormData,
      [e.target.name]: value
    });
  };

  const handleSubmitCoupon = async (e) => {
    e.preventDefault();
    
    try {
      const couponData = {
        code: couponFormData.code.toUpperCase().trim(),
        type: couponFormData.type,
        discount: parseFloat(couponFormData.discount),
        description: couponFormData.description || '',
        usageLimit: couponFormData.usageLimit ? parseInt(couponFormData.usageLimit) : null,
        usedCount: editingCoupon ? couponFormData.usedCount : 0,
        active: couponFormData.active
      };

      if (!couponData.code) {
        alert('Código do cupom é obrigatório');
        return;
      }

      if (isNaN(couponData.discount) || couponData.discount <= 0) {
        alert('Valor do desconto deve ser maior que zero');
        return;
      }

      if (couponData.type === 'percentage' && couponData.discount > 100) {
        alert('Desconto percentual não pode ser maior que 100%');
        return;
      }

      if (editingCoupon) {
        await api.updateCoupon(editingCoupon.id, couponData);
      } else {
        await api.createCoupon(couponData);
      }

      setShowCouponForm(false);
      setEditingCoupon(null);
      setCouponFormData({
        code: '',
        type: 'percentage',
        discount: '',
        description: '',
        usageLimit: '',
        usedCount: 0,
        active: true
      });
      loadData();
    } catch (error) {
      console.error('Erro ao salvar cupom:', error);
      alert(`Erro ao salvar cupom: ${error.message || 'Erro desconhecido'}`);
    }
  };

  const handleEditCoupon = (coupon) => {
    setEditingCoupon(coupon);
    setCouponFormData({
      code: coupon.code,
      type: coupon.type,
      discount: coupon.discount,
      description: coupon.description,
      usageLimit: coupon.usageLimit || '',
      usedCount: coupon.usedCount || 0,
      active: coupon.active
    });
    setShowCouponForm(true);
  };

  const handleDeleteCoupon = async (id) => {
    setConfirmModal({
      isOpen: true,
      title: '⚠️ Confirmar Exclusão',
      message: 'Tem certeza que deseja deletar este cupom?',
      onConfirm: async () => {
        try {
          await api.deleteCoupon(id);
          loadData();
          setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: null });
        } catch (error) {
          console.error('Erro ao deletar cupom:', error);
          alert('Erro ao deletar cupom');
        }
      }
    });
  };

  const handleToggleCouponStatus = async (id, currentStatus) => {
    try {
      await api.updateCoupon(id, { active: !currentStatus });
      loadData();
    } catch (error) {
      console.error('Erro ao atualizar status do cupom:', error);
      alert('Erro ao atualizar status do cupom');
    }
  };

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header">
          <div>
            <h1>⚙️ Painel Administrativo</h1>
            <p className="admin-welcome">Bem-vindo, <strong>{user?.name}</strong>!</p>
          </div>
          <button 
            className="logout-btn" 
            onClick={() => {
              logout();
              navigate('/');
            }}
          >
            🚪 Sair
          </button>
        </div>
        <div className="admin-tabs">
          <button
            className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            📦 Produtos
          </button>
          <button
            className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            📋 Pedidos
          </button>
          <button
            className={`tab-btn ${activeTab === 'coupons' ? 'active' : ''}`}
            onClick={() => setActiveTab('coupons')}
          >
            🎟️ Cupons
          </button>
          <button
            className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            ⭐ Avaliações
          </button>
        </div>
        {activeTab === 'products' && (
          <div className="admin-content">
            <div className="content-header">
              <h2>Gerenciar Produtos</h2>
              <button
                className="add-btn"
                onClick={() => {
                  setShowProductForm(true);
                  setEditingProduct(null);
                  setFormData({
                    name: '',
                    description: '',
                    price: '',
                    image: '',
                    category: '',
                    stock: '',
                    featured: false
                  });
                }}
              >
                + Adicionar Produto
              </button>
            </div>
            {showProductForm && (
              <div className="modal-overlay" onClick={() => setShowProductForm(false)}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <h2>{editingProduct ? 'Editar Produto' : 'Novo Produto'}</h2>
                    <button className="close-btn" onClick={() => setShowProductForm(false)}>×</button>
                  </div>

                  <form onSubmit={handleSubmitProduct} className="product-form">
                    <div className="form-group">
                      <label>Nome do Produto *</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Descrição *</label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleFormChange}
                        rows="3"
                        required
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Preço (R$) *</label>
                        <input
                          type="number"
                          name="price"
                          value={formData.price}
                          onChange={handleFormChange}
                          step="0.01"
                          min="0"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Estoque *</label>
                        <input
                          type="number"
                          name="stock"
                          value={formData.stock}
                          onChange={handleFormChange}
                          min="0"
                          required
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Categoria *</label>
                      <input
                        type="text"
                        name="category"
                        value={formData.category}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>URL da Imagem Principal *</label>
                      <input
                        type="url"
                        name="image"
                        value={formData.image}
                        onChange={handleFormChange}
                        placeholder="https://exemplo.com/imagem.jpg"
                        required
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Imagens Adicionais</label>
                      <div className="media-list">
                        {Array.isArray(formData.images) && formData.images.map((img, index) => (
                          <div key={index} className="media-item">
                            <img src={img} alt={`Imagem ${index + 1}`} />
                            <button type="button" onClick={() => handleRemoveImage(index)}>🗑️</button>
                          </div>
                        ))}
                        <button type="button" className="add-media-btn" onClick={handleAddImage}>
                          ➕<br/>Imagem
                        </button>
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>Vídeos</label>
                      <div className="media-list">
                        {Array.isArray(formData.videos) && formData.videos.map((video, index) => (
                          <div key={index} className="media-item video-item">
                            <span>🎥 Vídeo {index + 1}</span>
                            <button type="button" onClick={() => handleRemoveVideo(index)}>🗑️</button>
                          </div>
                        ))}
                        <button type="button" className="add-media-btn" onClick={handleAddVideo}>
                          ➕<br/>Vídeo
                        </button>
                      </div>
                    </div>
                    
                    <div className="checkbox-group">
                      <label>
                        <input
                          type="checkbox"
                          name="featured"
                          checked={formData.featured}
                          onChange={handleFormChange}
                        />
                        <span>Produto em Destaque</span>
                      </label>
                    </div>
                    <div className="form-group">
                      <label>Desconto (%)</label>
                      <input
                        type="number"
                        name="discount"
                        value={formData.discount}
                        onChange={handleFormChange}
                        min="0"
                        max="100"
                        step="1"
                        placeholder="0"
                      />
                    </div>
                    <div className="form-actions">
                      <button type="button" className="cancel-btn" onClick={() => setShowProductForm(false)}>
                        Cancelar
                      </button>
                      <button type="submit" className="save-btn">
                        {editingProduct ? 'Atualizar' : 'Criar'} Produto
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
            {loading ? (
              <LoadingState message="Carregando dados..." />
            ) : error ? (
              <ErrorState 
                error={error} 
                onRetry={loadData}
                title="Erro ao carregar dados"
              />
            ) : (
              <div className="products-table">
                <table>
                  <thead>
                    <tr>
                      <th>Imagem</th>
                      <th>Nome</th>
                      <th>Categoria</th>
                      <th>Preço</th>
                      <th>Desconto</th>
                      <th>Estoque</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(product => (
                      <tr key={product.id}>
                        <td>
                          <img src={product.image} alt={product.name} className="table-image" />
                        </td>
                        <td>
                          <strong>{product.name}</strong>
                          {product.featured && <span className="featured-tag">⭐</span>}
                        </td>
                        <td>{product.category}</td>
                        <td>R$ {product.price.toFixed(2)}</td>
                        <td>
                          {product.discount > 0 ? (
                            <span style={{color: '#f5576c', fontWeight: '600'}}>-{product.discount}%</span>
                          ) : (
                            <span>-</span>
                          )}
                        </td>
                        <td>
                          <span className={`stock-badge ${product.stock === 0 ? 'out' : product.stock < 5 ? 'low' : ''}`}>
                            {product.stock}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button className="edit-btn" onClick={() => handleEditProduct(product)}>
                              ✏️
                            </button>
                            <button className="delete-btn" onClick={() => handleDeleteProduct(product.id)}>
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        {activeTab === 'orders' && (
          <div className="admin-content">
            <div className="content-header">
              <h2>Pedidos Recentes</h2>
            </div>
            {loading ? (
              <LoadingState message="Carregando pedidos..." />
            ) : error ? (
              <ErrorState 
                error={error} 
                onRetry={loadData}
                title="Erro ao carregar pedidos"
              />
            ) : orders.length === 0 ? (
              <EmptyState 
                icon="📋"
                title="Nenhum pedido encontrado"
                message="Ainda não há pedidos registrados."
              />
            ) : (
              <div className="orders-list">
                {orders.map(order => (
                  <div key={order.id} className="order-card">
                    <div className="order-header">
                      <div>
                        <h3>Pedido #{order.id}</h3>
                        <p className="order-date">
                          {new Date(order.createdAt).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                      <select
                        className={`status-select ${order.status}`}
                        value={order.status}
                        onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                      >
                        <option value="pending">Pendente</option>
                        <option value="processing">Processando</option>
                        <option value="shipped">Enviado</option>
                        <option value="delivered">Entregue</option>
                        <option value="cancelled">Cancelado</option>
                      </select>
                    </div>
                    <div className="order-customer">
                      <p><strong>Cliente:</strong> {order.customer.name}</p>
                      <p><strong>Email:</strong> {order.customer.email}</p>
                      <p><strong>Telefone:</strong> {order.customer.phone}</p>
                      <p><strong>Endereço:</strong> {order.customer.address}, {order.customer.city} - {order.customer.state}</p>
                    </div>
                    <div className="order-items">
                      <h4>Itens:</h4>
                      {order.items.map((item, index) => (
                        <div key={index} className="order-item">
                          <span>{item.name} x{item.quantity}</span>
                          <span>R$ {(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="order-footer">
                      <span className="payment-method">💳 {order.paymentMethod}</span>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <span className="order-total">
                          <strong>Total: R$ {order.total.toFixed(2)}</strong>
                        </span>
                        <button 
                          className="delete-btn" 
                          onClick={() => handleDeleteOrder(order.id)}
                          style={{ padding: '0.5rem 1rem' }}
                          title="Deletar pedido"
                        >
                          🗑️ Deletar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'coupons' && (
          <div className="admin-content">
            <div className="content-header">
              <h2>Gerenciar Cupons</h2>
              <button
                className="add-btn"
                onClick={() => {
                  setShowCouponForm(true);
                  setEditingCoupon(null);
                  setCouponFormData({
                    code: '',
                    type: 'percentage',
                    discount: '',
                    description: '',
                    usageLimit: '',
                    usedCount: 0,
                    active: true
                  });
                }}
              >
                + Adicionar Cupom
              </button>
            </div>

            {showCouponForm && (
              <div className="modal-overlay" onClick={() => setShowCouponForm(false)}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <h2>{editingCoupon ? 'Editar Cupom' : 'Novo Cupom'}</h2>
                    <button className="close-btn" onClick={() => setShowCouponForm(false)}>×</button>
                  </div>

                  <form onSubmit={handleSubmitCoupon} className="product-form">
                    <div className="form-group">
                      <label>Código do Cupom *</label>
                      <input
                        type="text"
                        name="code"
                        value={couponFormData.code}
                        onChange={handleCouponFormChange}
                        placeholder="Ex: VASS20"
                        style={{ textTransform: 'uppercase' }}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Tipo de Desconto *</label>
                      <select
                        name="type"
                        value={couponFormData.type}
                        onChange={handleCouponFormChange}
                        required
                      >
                        <option value="percentage">Porcentagem (%)</option>
                        <option value="fixed">Valor Fixo (R$)</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>
                        Valor do Desconto * 
                        {couponFormData.type === 'percentage' ? ' (%)' : ' (R$)'}
                      </label>
                      <input
                        type="number"
                        name="discount"
                        value={couponFormData.discount}
                        onChange={handleCouponFormChange}
                        min="0"
                        max={couponFormData.type === 'percentage' ? '100' : undefined}
                        step={couponFormData.type === 'percentage' ? '1' : '0.01'}
                        placeholder={couponFormData.type === 'percentage' ? '0-100' : '0.00'}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Descrição</label>
                      <input
                        type="text"
                        name="description"
                        value={couponFormData.description}
                        onChange={handleCouponFormChange}
                        placeholder="Ex: 20% de desconto"
                      />
                    </div>

                    <div className="form-group">
                      <label>Limite de Uso</label>
                      <input
                        type="number"
                        name="usageLimit"
                        value={couponFormData.usageLimit}
                        onChange={handleCouponFormChange}
                        min="1"
                        placeholder="Ilimitado"
                      />
                      <small style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                        Deixe em branco para uso ilimitado
                      </small>
                    </div>

                    <div className="form-group checkbox-group">
                      <label>
                        <input
                          type="checkbox"
                          name="active"
                          checked={couponFormData.active}
                          onChange={handleCouponFormChange}
                        />
                        Cupom Ativo
                      </label>
                    </div>

                    <div className="form-actions">
                      <button type="button" className="cancel-btn" onClick={() => setShowCouponForm(false)}>
                        Cancelar
                      </button>
                      <button type="submit" className="save-btn">
                        {editingCoupon ? 'Atualizar' : 'Criar'} Cupom
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {loading ? (
              <LoadingState message="Carregando cupons..." />
            ) : error ? (
              <ErrorState 
                error={error} 
                onRetry={loadData}
                title="Erro ao carregar cupons"
              />
            ) : (
              <div className="coupons-table">
                <table>
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Tipo</th>
                      <th>Desconto</th>
                      <th>Descrição</th>
                      <th>Uso</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coupons.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                          Nenhum cupom cadastrado
                        </td>
                      </tr>
                    ) : (
                      coupons.map(coupon => (
                        <tr key={coupon.id}>
                          <td>
                            <strong style={{ fontFamily: 'monospace', fontSize: '1.1rem' }}>
                              {coupon.code}
                            </strong>
                          </td>
                          <td>
                            <span className="coupon-type-badge">
                              {coupon.type === 'percentage' ? '📊 Porcentagem' : '💵 Valor Fixo'}
                            </span>
                          </td>
                          <td>
                            <span style={{ color: '#48bb78', fontWeight: '600' }}>
                              {coupon.type === 'percentage' 
                                ? `-${coupon.discount}%` 
                                : `R$ ${coupon.discount.toFixed(2)}`
                              }
                            </span>
                          </td>
                          <td>{coupon.description || '-'}</td>
                          <td>
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                              {coupon.usedCount || 0}
                              {coupon.usageLimit ? ` / ${coupon.usageLimit}` : ' / ∞'}
                            </span>
                          </td>
                          <td>
                            <button
                              className={`status-badge ${coupon.active ? 'active' : 'inactive'}`}
                              onClick={() => handleToggleCouponStatus(coupon.id, coupon.active)}
                            >
                              {coupon.active ? '✓ Ativo' : '✗ Inativo'}
                            </button>
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button
                                className="edit-btn icon-btn"
                                onClick={() => handleEditCoupon(coupon)}
                                title="Editar cupom"
                              >
                                ✏️
                              </button>
                              <button
                                className="delete-btn icon-btn"
                                onClick={() => handleDeleteCoupon(coupon.id)}
                                title="Deletar cupom"
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="admin-content">
            <div className="content-header">
              <h2>Gerenciar Avaliações</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Total de avaliações: {reviews.length}
              </p>
            </div>
            {loading ? (
              <LoadingState message="Carregando avaliações..." />
            ) : error ? (
              <ErrorState 
                error={error} 
                onRetry={loadData}
                title="Erro ao carregar avaliações"
              />
            ) : reviews.length === 0 ? (
              <EmptyState 
                icon="⭐"
                title="Nenhuma avaliação encontrada"
                message="Ainda não há avaliações registradas."
              />
            ) : (
              <div className="table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Produto</th>
                      <th>Autor</th>
                      <th>Avaliação</th>
                      <th>Comentário</th>
                      <th>Data</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviews.map((review) => (
                      <tr key={`${review.productId}-${review.id}`}>
                        <td>
                          <strong>{review.productName}</strong>
                          <br />
                          <small style={{ color: 'var(--text-secondary)' }}>
                            ID: {review.productId}
                          </small>
                        </td>
                        <td>{review.author}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.25rem' }}>
                            {Array.from({ length: 5 }, (_, i) => (
                              <span key={i} style={{ color: i < review.rating ? '#fbbf24' : '#cbd5e0' }}>
                                ★
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>
                          <div style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {review.comment}
                          </div>
                        </td>
                        <td>
                          {new Date(review.date).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </td>
                        <td>
                          <button
                            className="delete-btn"
                            onClick={() => {
                              handleDeleteReview(review.productId, review.id);
                              loadData();
                            }}
                            title="Deletar avaliação"
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      <Modal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ isOpen: false, title: '', message: '', onConfirm: null })}
        title={confirmModal.title}
        message={confirmModal.message}
        onConfirm={confirmModal.onConfirm}
      />

      {urlModal.isOpen && (
        <div className="url-modal-overlay" onClick={() => setUrlModal({ isOpen: false, type: '', title: '', inputValue: '' })}>
          <div className="url-modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{urlModal.title}</h3>
            <input
              type="url"
              placeholder={urlModal.type === 'image' ? 'https://exemplo.com/imagem.jpg' : 'https://www.youtube.com/watch?v=...'}
              value={urlModal.inputValue}
              onChange={(e) => setUrlModal({ ...urlModal, inputValue: e.target.value })}
              autoFocus
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleUrlModalConfirm();
                }
              }}
            />
            <div className="url-modal-actions">
              <button 
                className="cancel-btn" 
                onClick={() => setUrlModal({ isOpen: false, type: '', title: '', inputValue: '' })}
              >
                Cancelar
              </button>
              <button className="save-btn" onClick={handleUrlModalConfirm}>
                Adicionar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Admin;