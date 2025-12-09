import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import ErrorMessage from '../components/ErrorMessage';
import { api } from '../services/api';
import './Home.css';

const Home = () => {
  const location = useLocation();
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

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const searchParam = params.get('search');
    if (searchParam) {
      setSearchTerm(searchParam);
    }
  }, [location.search]);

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
  const stats = [
    { label: 'Produtos ativos', value: products.length || '—' },
    { label: 'Categorias', value: (categories.length - 1) || '—' },
    { label: 'Destaques', value: featuredProducts.length || '—' },
  ];

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">nova temporada • 2025</div>
          <h1 className="hero-title">Tecnologia com curadoria premium</h1>
          <p className="hero-subtitle">
            Combine performance, design e inovação. Selecionamos o melhor do universo tech para elevar seu setup.
          </p>
          <div className="hero-actions">
            <a href="#produtos" className="hero-cta primary">Ver novidades</a>
            <a href="#filtros" className="hero-cta ghost">Filtrar catálogo</a>
          </div>
          <div className="hero-stats">
            {stats.map(item => (
              <div key={item.label} className="stat-card">
                <span className="stat-value">{item.value}</span>
                <span className="stat-label">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="hero-visual">
          <div className="glass-card">
            <div className="glass-tag">coleção destaque</div>
            <div className="glass-title">Dispositivos inteligentes</div>
            <p className="glass-text">Experiências fluidas, materiais premium e integração total para o seu dia.</p>
            <div className="glass-row">
              <span>Entrega expressa</span>
              <span>Garantia estendida</span>
              <span>Checkout seguro</span>
            </div>
          </div>
          <div className="floating-badge">Frete rápido para todo o Brasil</div>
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
            <div className="section-header">
              <div>
                <p className="section-kicker">curadoria escolhida</p>
                <h2 className="section-title">Produtos em destaque</h2>
                <p className="section-subtitle">Peças icônicas, melhor preço e entrega imediata.</p>
              </div>
              <a href="#produtos" className="inline-link">Ver catálogo completo →</a>
            </div>
            <div className="products-grid featured-grid">
              {featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="products-section" id="produtos">
        <div className="container">
          <div className="section-header" id="filtros">
            <div>
              <p className="section-kicker">catálogo completo</p>
              <h2 className="section-title">Escolha o que combina com você</h2>
              <p className="section-subtitle">Filtre por categoria, faixa de preço ou ordene como preferir.</p>
            </div>
            
            <div className="filters-container">
              <div className="filter-card">
                <div className="search-box">
                <input
                  type="text"
                  placeholder="Buscar produtos ou marcas..."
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
              </div>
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