import React from 'react';
import './Modal.css';

const Modal = ({ isOpen, onClose, title, message, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">{title}</h2>
        <p className="modal-message">{message}</p>
        <div className="modal-actions">
          {onConfirm ? (
            <>
              <button className="modal-btn modal-btn-secondary" onClick={onClose}>
                Cancelar
              </button>
              <button className="modal-btn modal-btn-primary" onClick={onConfirm}>
                Confirmar
              </button>
            </>
          ) : (
            <button className="modal-btn modal-btn-primary" onClick={onClose}>
              OK
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Modal;
