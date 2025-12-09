import React from 'react';
import { Link } from 'react-router-dom';
import './NotFound.css';

const NotFound = () => {
  return (
    <div className="not-found">
      <div className="not-found-content">
        <div className="error-code">404</div>
        <h1 className="error-title">Página Não Encontrada</h1>
        <p className="error-description">
          A página que você está procurando não existe ou foi movida.
        </p>
        <Link to="/" className="btn-home">
          🏠 Voltar para Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;