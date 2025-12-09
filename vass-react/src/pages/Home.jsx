import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import ErrorMessage from '../components/ErrorMessage';
import { api } from '../services/api';
import './Home.css';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [sortBy, setSortBy] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('Iniciando carregamento de produtos...');
      const data = await api.getProducts();
      console.log('Produtos recebidos:', data);
      setProducts(data);
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
      setError(error);
    } finally {
      setLoading(false);
    }
  };
  const categories = ['all', ...new Set(products.map(p => p.category))];
  
  const filteredProducts = products.filter(product => {
    const matchesCategory = filter === 'all' || product.category === filter;
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMinPrice = !priceRange.min || product.price >= parseFloat(priceRange.min);
    const matchesMaxPrice = !priceRange.max || product.price <= parseFloat(priceRange.max);
    return matchesCategory && matchesSearch && matchesMinPrice && matchesMaxPrice;
  }).sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
    if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
    return 0;
  });

  const featuredProducts = products.filter(p => p.featured);

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Bem-vindo à VassCommerceV2</h1>
          <p className="hero-subtitle">
            Os melhores produtos de tecnologia com os melhores preços
          </p>
        </div>
      </section>

      {error && (
        <div className="container">
          <ErrorMessage 
            error={error} 
            onRetry={loadProducts}
            onDismiss={() => setError(null)}
          />
        </div>
      )}

      {featuredProducts.length > 0 && (
        <section className="featured-section">
          <div className="container">
            <h2 className="section-title">⭐ Produtos em Destaque</h2>
            <div className="products-grid">
              {featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="products-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Todos os Produtos</h2>
            
            <div className="filters-container">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="🔍 Buscar produtos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>
              <div className="price-filter">
                <input
                  type="number"
                  placeholder="Preço mín."
                  value={priceRange.min}
                  onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                  className="price-input"
                />
                <span className="price-separator">-</span>
                <input
                  type="number"
                  placeholder="Preço máx."
                  value={priceRange.max}
                  onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                  className="price-input"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="sort-select"
              >
                <option value="">Ordenar por</option>
                <option value="price-asc">Menor preço</option>
                <option value="price-desc">Maior preço</option>
                <option value="name-asc">A-Z</option>
                <option value="name-desc">Z-A</option>
              </select>
              <div className="filter-buttons">
                {categories.map(category => (
                  <button
                    key={category}
                    className={`filter-btn ${filter === category ? 'active' : ''}`}
                    onClick={() => setFilter(category)}
                  >
                    {category === 'all' ? 'Todos' : category}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {loading ? (
            <div className="loading">Carregando produtos...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="empty-state">Nenhum produto encontrado</div>
          ) : (
            <div className="products-grid">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
export default Home;