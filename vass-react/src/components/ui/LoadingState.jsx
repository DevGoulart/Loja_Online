import React from 'react';
import LoadingSpinner from './LoadingSpinner';
import './LoadingState.css';

const LoadingState = ({ 
  message = 'Carregando...', 
  size = 'large',
  fullScreen = false,
  className = '' 
}) => {
  return (
    <div className={`loading-state ${fullScreen ? 'loading-fullscreen' : ''} ${className}`}>
      <LoadingSpinner size={size} />
      {message && <p className="loading-message">{message}</p>}
    </div>
  );
};

export default LoadingState;

