import React, { useState } from 'react';
import ErrorMessage from '../components/ErrorMessage';
import { HTTPError } from '../services/api';
import './ErrorTest.css';

const ErrorTest = () => {
  const [error, setError] = useState(null);

  const testErrors = [
    { code: 400, message: 'Requisição inválida. Verifique os dados enviados.' },
    { code: 401, message: 'Não autorizado. Faça login para continuar.' },
    { code: 403, message: 'Acesso negado. Você não tem permissão.' },
    { code: 404, message: 'Produto não encontrado.' },
    { code: 408, message: 'Tempo de requisição esgotado.' },
    { code: 429, message: 'Muitas requisições. Aguarde um momento.' },
    { code: 500, message: 'Erro interno do servidor.' },
    { code: 503, message: 'Servidor indisponível.' },
  ];

  const simulateError = (code, message) => {
    const error = new HTTPError(message, code);
    setError(error);
  };

  return (
    <div className="error-test">
      <div className="container">
        <h1>🧪 Teste de Códigos de Erro HTTP</h1>
        <p className="subtitle">Clique nos botões abaixo para simular diferentes códigos de erro</p>

        {error && (
          <ErrorMessage 
            error={error} 
            onRetry={() => console.log('Retry clicado')}
            onDismiss={() => setError(null)}
          />
        )}

        <div className="error-grid">
          {testErrors.map(({ code, message }) => (
            <button
              key={code}
              className={`error-btn status-${Math.floor(code / 100)}xx`}
              onClick={() => simulateError(code, message)}
            >
              <div className="error-code">{code}</div>
              <div className="error-label">{message}</div>
            </button>
          ))}
        </div>

        <div className="info-section">
          <h2>📚 Códigos Implementados</h2>
          <div className="status-categories">
            <div className="status-category">
              <h3 className="cat-4xx">4xx - Erro do Cliente</h3>
              <ul>
                <li><strong>400</strong> - Bad Request</li>
                <li><strong>401</strong> - Unauthorized</li>
                <li><strong>403</strong> - Forbidden</li>
                <li><strong>404</strong> - Not Found</li>
                <li><strong>408</strong> - Request Timeout</li>
                <li><strong>422</strong> - Unprocessable Entity</li>
                <li><strong>429</strong> - Too Many Requests</li>
              </ul>
            </div>
            <div className="status-category">
              <h3 className="cat-5xx">5xx - Erro do Servidor</h3>
              <ul>
                <li><strong>500</strong> - Internal Server Error</li>
                <li><strong>502</strong> - Bad Gateway</li>
                <li><strong>503</strong> - Service Unavailable</li>
                <li><strong>504</strong> - Gateway Timeout</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErrorTest;