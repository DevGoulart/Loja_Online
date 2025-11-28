import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import './Admin.css';

const Admin = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    category: '',
    stock: '',
    featured: false,
    discount: 0
  });
  useEffect(() => {
    loadData();
  }, [activeTab]);
  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'products') {
        const data = await api.getProducts();
        setProducts(data);
      } else {
        const data = await api.getOrders();
        setOrders(data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };
  const handleFormChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value
    });
  };
  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    
    try {
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        discount: parseFloat(formData.discount) || 0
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
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      category: product.category,
      stock: product.stock,
      featured: product.featured || false,
      discount: product.discount || 0
    });
    setShowProductForm(true);
  };
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Tem certeza que deseja deletar este produto?')) return;
    
    try {
      await api.deleteProduct(id);
      loadData();
    } catch (error) {
      console.error('Erro ao deletar produto:', error);
      alert('Erro ao deletar produto');
    }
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
                      <label>URL da Imagem *</label>
                      <input
                        type="url"
                        name="image"
                        value={formData.image}
                        onChange={handleFormChange}
                        placeholder="https://exemplo.com/imagem.jpg"
                        required
                      />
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
              <div className="loading">Carregando...</div>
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
              <div className="loading">Carregando...</div>
            ) : orders.length === 0 ? (
              <div className="empty-state">Nenhum pedido encontrado</div>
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
                      <span className="order-total">
                        <strong>Total: R$ {order.total.toFixed(2)}</strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
export default Admin;