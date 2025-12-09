import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { Input, Select, Button, LoadingState, ErrorState, EmptyState } from '../components/ui';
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
  
  // Refs para evitar múltiplas chamadas simultâneas
  const loadingRef = useRef(false);
  const retryTimeoutRef = useRef(null);

  useEffect(() => {
    loadProducts();
    
    // Cleanup: cancelar timeout se componente desmontar
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const searchParam = params.get('search');
    if (searchParam) {
      setSearchTerm(searchParam);
    }
  }, [location.search]);

  const loadProducts = async (isRetry = false) => {
    // Evitar múltiplas chamadas simultâneas
    if (loadingRef.current && !isRetry) {
      return;
    }
    
    try {
      loadingRef.current = true;
      setLoading(true);
      setError(null);
      console.log('Iniciando carregamento de produtos...');
      const data = await api.getProducts();
      console.log('Produtos recebidos:', data);
      setProducts(data || []);
      loadingRef.current = false;
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
      loadingRef.current = false;
      
      // Se for erro 429, aguardar antes de permitir retry
      if (error.status === 429) {
        const retryAfter = error.response?.retryAfter || 5; // 5 segundos por padrão
        setError({
          ...error,
          retryAfter,
          message: `Muitas requisições. Aguarde ${retryAfter} segundos antes de tentar novamente.`
        });
        
        // Auto-retry após o tempo especificado
        if (retryTimeoutRef.current) {
          clearTimeout(retryTimeoutRef.current);
        }
        retryTimeoutRef.current = setTimeout(() => {
          loadProducts(true);
        }, retryAfter * 1000);
      } else {
        setError(error);
      }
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
        <div className="error-banner-wrapper">
          <div className="container">
            <ErrorState 
              error={error} 
              onRetry={() => {
                if (retryTimeoutRef.current) {
                  clearTimeout(retryTimeoutRef.current);
                }
                loadProducts(true);
              }}
              onDismiss={() => {
                setError(null);
                if (retryTimeoutRef.current) {
                  clearTimeout(retryTimeoutRef.current);
                }
              }}
            />
          </div>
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
                  <Input
                    type="text"
                    placeholder="Buscar produtos ou marcas..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                </div>
                <div className="price-filter">
                  <Input
                    type="number"
                    placeholder="Preço mín."
                    value={priceRange.min}
                    onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                    className="price-input"
                  />
                  <span className="price-separator">-</span>
                  <Input
                    type="number"
                    placeholder="Preço máx."
                    value={priceRange.max}
                    onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                    className="price-input"
                  />
                </div>
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  placeholder="Ordenar por"
                  options={[
                    { value: 'price-asc', label: 'Menor preço' },
                    { value: 'price-desc', label: 'Maior preço' },
                    { value: 'name-asc', label: 'A-Z' },
                    { value: 'name-desc', label: 'Z-A' }
                  ]}
                  className="sort-select"
                />
              </div>
              <div className="filter-buttons">
                {categories.map(category => (
                  <Button
                    key={category}
                    variant={filter === category ? 'primary' : 'ghost'}
                    size="small"
                    onClick={() => setFilter(category)}
                    className={filter === category ? 'active' : ''}
                  >
                    {category === 'all' ? 'Todos' : category}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          {loading && products.length === 0 ? (
            <LoadingState message="Carregando produtos..." />
          ) : filteredProducts.length === 0 && !loading ? (
            <EmptyState 
              icon="🔍"
              title="Nenhum produto encontrado"
              message="Tente ajustar os filtros ou buscar por outro termo."
            />
          ) : filteredProducts.length > 0 ? (
            <div className="products-grid">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
};
export default Home;