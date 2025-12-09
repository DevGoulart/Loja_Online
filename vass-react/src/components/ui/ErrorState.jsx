import React from 'react';
import Button from './Button';
import './ErrorState.css';

const ErrorState = ({ 
  error, 
  onRetry, 
  onDismiss,
  title,
  message,
  className = '' 
}) => {
  const errorTitle = title || error?.status 
    ? `Erro ${error.status}` 
    : 'Erro';
  
  const errorMessage = message || error?.message || 'Ocorreu um erro inesperado';

  const getIcon = (status) => {
    if (!status) return '❌';
    if (status === 404) return '🔍';
    if (status === 401 || status === 403) return '🔒';
    if (status === 408 || status === 504) return '⏱️';
    if (status === 429) return '⚠️';
    if (status >= 500) return '🔧';
    return '❌';
  };

  return (
    <div className={`error-state ${className}`}>
      <div className="error-state-content">
        <div className="error-state-icon">
          {getIcon(error?.status)}
        </div>
        <h3 className="error-state-title">{errorTitle}</h3>
        <p className="error-state-message">{errorMessage}</p>
        {(onRetry || onDismiss) && (
          <div className="error-state-actions">
            {onRetry && (
              <Button variant="primary" onClick={onRetry}>
                🔄 Tentar Novamente
              </Button>
            )}
            {onDismiss && (
              <Button variant="ghost" onClick={onDismiss}>
                Fechar
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ErrorState;

