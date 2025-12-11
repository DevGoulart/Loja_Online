import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import { Input, Select, Button, LoadingState, ErrorState, EmptyState } from '../components/ui';
import { api } from '../services/api';
import './SearchResults.css';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [sortBy, setSortBy] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const loadingRef = useRef(false);
  const retryTimeoutRef = useRef(null);

  useEffect(() => {
    loadProducts();
    
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []);

  const loadProducts = async (isRetry = false) => {
    if (loadingRef.current && !isRetry) {
      return;
    }
    
    try {
      loadingRef.current = true;
      setLoading(true);
      setError(null);
      const data = await api.getProducts();
      setProducts(data || []);
      loadingRef.current = false;
    } catch (error) {
      loadingRef.current = false;
      
      if (error.status === 429) {
        const retryAfter = error.response?.retryAfter || 5;
        setError({
          ...error,
          retryAfter,
          message: `Muitas requisições. Aguarde ${retryAfter} segundos antes de tentar novamente.`
        });
        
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
    const matchesSearch = !query || product.name.toLowerCase().includes(query.toLowerCase());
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

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  useEffect(() => {
    setCurrentPage(1);
  }, [query, filter, priceRange.min, priceRange.max, sortBy]);

  return (
    <div className="search-results">
      <div className="container">
        <div className="search-header">
          <div className="search-title-section">
            <h1 className="search-title">
              {query ? `Resultados para "${query}"` : 'Buscar produtos'}
            </h1>
            <p className="search-subtitle">
              {filteredProducts.length > 0 
                ? `${filteredProducts.length} produto${filteredProducts.length !== 1 ? 's' : ''} encontrado${filteredProducts.length !== 1 ? 's' : ''}`
                : 'Nenhum produto encontrado'}
            </p>
          </div>
          <button className="back-to-home" onClick={() => navigate('/')}>
            ← Voltar para início
          </button>
        </div>

        <div className="filters-section">
          <div className="filter-card">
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

        {error && (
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
        )}

        {loading && products.length === 0 ? (
          <LoadingState message="Carregando produtos..." />
        ) : filteredProducts.length === 0 && !loading ? (
          <EmptyState 
            icon="🔍"
            title="Nenhum produto encontrado"
            message={query ? `Não encontramos produtos para "${query}". Tente ajustar os filtros ou buscar por outro termo.` : 'Tente ajustar os filtros ou buscar por outro termo.'}
          />
        ) : filteredProducts.length > 0 ? (
          <>
            <div className="products-grid">
              {paginatedProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </>
        ) : null}
      </div>
    </div>
  );
};

export default SearchResults;

