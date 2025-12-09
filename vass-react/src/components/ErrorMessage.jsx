import React from 'react';
import './ErrorMessage.css';

const ErrorMessage = ({ error, onRetry, onDismiss }) => {
  const status = error?.status || 500;
  const message = error?.message || 'Ocorreu um erro desconhecido';

  const getIcon = (status) => {
    if (status === 404) return '🔍';
    if (status === 401 || status === 403) return '🔒';
    if (status === 408 || status === 504) return '⏱️';
    if (status === 429) return '⚠️';
    if (status >= 500) return '🔧';
    return '❌';
  };

  const getTitle = (status) => {
    if (status === 404) return 'Não Encontrado';
    if (status === 401) return 'Não Autorizado';
    if (status === 403) return 'Acesso Negado';
    if (status === 408) return 'Tempo Esgotado';
    if (status === 429) return 'Muitas Requisições';
    if (status >= 500) return 'Erro no Servidor';
    return 'Erro';
  };

  return (
    <div className="error-message">
      <div className="error-content">
        <div className="error-icon">{getIcon(status)}</div>
        <div className="error-details">
          <h3 className="error-title">
            {getTitle(status)} ({status})
          </h3>
          <p className="error-text">{message}</p>
        </div>
      </div>
      <div className="error-actions">
        {onRetry && (
          <button onClick={onRetry} className="btn-retry">
            🔄 Tentar Novamente
          </button>
        )}
        {onDismiss && (
          <button onClick={onDismiss} className="btn-dismiss">
            ✕
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorMessage;