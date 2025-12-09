import React from 'react';
import './EmptyState.css';

const EmptyState = ({ 
  icon = '📦',
  title = 'Nenhum item encontrado',
  message = 'Não há itens para exibir no momento.',
  action,
  className = '' 
}) => {
  return (
    <div className={`empty-state ${className}`}>
      <div className="empty-state-content">
        <div className="empty-state-icon">{icon}</div>
        <h3 className="empty-state-title">{title}</h3>
        <p className="empty-state-message">{message}</p>
        {action && (
          <div className="empty-state-action">
            {action}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmptyState;

