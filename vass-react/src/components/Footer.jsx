import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3 className="footer-title">VassCommerce</h3>
          <p className="footer-description">
            Sua loja online de tecnologia com os melhores produtos e preços do mercado.
          </p>
          <div className="newsletter">
            <p className="newsletter-title">Receba novidades e ofertas exclusivas</p>
            <div className="newsletter-form">
              <input type="email" placeholder="Seu e-mail" />
              <button type="button">Quero receber</button>
            </div>
          </div>
          <div className="social-links">
            <a href="#" className="social-link">LinkedIn</a>
            <a href="#" className="social-link">Instagram</a>
            <a href="#" className="social-link">Dribbble</a>
            <a href="#" className="social-link">Behance</a>
          </div>
        </div>

        <div className="footer-section">
          <h4 className="footer-subtitle">Contato</h4>
          <ul className="footer-list">
            <li>📞 (11) 99999-9999</li>
            <li>📧 contato@vasscommercev2.com</li>
            <li>💬 WhatsApp: (11) 98888-8888</li>
            <li>🕐 Seg-Sex: 9h às 18h</li>
          </ul>
        </div>

        <div className="footer-section">
          <h4 className="footer-subtitle">Endereço</h4>
          <ul className="footer-list">
            <li>📍 Rua Exemplo, 123</li>
            <li>Centro - São Paulo/SP</li>
            <li>CEP: 01234-567</li>
          </ul>
        </div>

        <div className="footer-section">
          <h4 className="footer-subtitle">Links Úteis</h4>
          <ul className="footer-list">
            <li><a href="/">Início</a></li>
            <li><a href="/cart">Carrinho</a></li>
            <li><a href="/about">Sobre Nós</a></li>
            <li><a href="/help">Ajuda/FAQ</a></li>
            <li><a href="/privacy-policy">Política de Privacidade</a></li>
            <li><a href="/terms-of-service">Termos de Uso</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4 className="footer-subtitle">Formas de Pagamento</h4>
          <div className="payment-methods">
            <span className="payment-icon">💳</span>
            <span className="payment-icon">💰</span>
            <span className="payment-icon">📱</span>
            <span className="payment-icon">🏦</span>
          </div>
          <p className="payment-text">Cartão, Pix, Boleto</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2025 VassCommerceV2. Todos os direitos reservados.</p>
        <p>Desenvolvido com ❤️ por VassCommerceV2 Team</p>
      </div>
    </footer>
  );
};

export default Footer;
