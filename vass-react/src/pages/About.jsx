import React from 'react';
import './About.css';

const About = () => {
  return (
    <div className="about-page">
      <div className="container">
        <div className="about-hero">
          <h1>Sobre a Vass</h1>
          <p className="hero-subtitle">
            Transformando a forma como você compra online desde 2020
          </p>
        </div>

        <section className="about-section">
          <div className="section-content">
            <div className="section-icon">📖</div>
            <h2>Nossa História</h2>
            <p>
              A Vass nasceu em 2020 com um propósito claro: revolucionar a experiência de compras online no Brasil. 
              Fundada por uma equipe de empreendedores apaixonados por tecnologia e inovação, começamos com um pequeno 
              catálogo de produtos eletrônicos e, através da dedicação e confiança dos nossos clientes, crescemos para 
              nos tornar uma das plataformas de e-commerce mais completas do mercado.
            </p>
            <p>
              Ao longo dos anos, expandimos nossa atuação para diversas categorias, sempre mantendo nosso compromisso 
              com qualidade, preços competitivos e atendimento excepcional. Hoje, atendemos milhares de clientes em 
              todo o país, oferecendo desde eletrônicos de última geração até produtos para o lar e estilo de vida.
            </p>
          </div>
        </section>

        <section className="about-section alternate">
          <div className="section-content">
            <div className="mvv-grid">
              <div className="mvv-card">
                <div className="mvv-icon">🎯</div>
                <h3>Missão</h3>
                <p>
                  Proporcionar uma experiência de compra online excepcional, oferecendo produtos de qualidade com 
                  preços justos e um atendimento que supera as expectativas dos nossos clientes.
                </p>
              </div>

              <div className="mvv-card">
                <div className="mvv-icon">🔭</div>
                <h3>Visão</h3>
                <p>
                  Ser reconhecida como a plataforma de e-commerce mais confiável e inovadora do Brasil, referência 
                  em qualidade de produtos, tecnologia e satisfação do cliente.
                </p>
              </div>

              <div className="mvv-card">
                <div className="mvv-icon">💎</div>
                <h3>Valores</h3>
                <ul>
                  <li><strong>Transparência:</strong> Informações claras e honestas em todas as nossas relações</li>
                  <li><strong>Qualidade:</strong> Compromisso com produtos e serviços de excelência</li>
                  <li><strong>Inovação:</strong> Busca constante por melhorias e novas soluções</li>
                  <li><strong>Respeito:</strong> Valorização de clientes, parceiros e colaboradores</li>
                  <li><strong>Sustentabilidade:</strong> Responsabilidade social e ambiental</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="about-section">
          <div className="section-content">
            <div className="section-icon">⭐</div>
            <h2>Nossos Diferenciais</h2>
            <div className="differentials-grid">
              <div className="differential-card">
                <div className="differential-icon">🚚</div>
                <h4>Entrega Rápida</h4>
                <p>Frete grátis em todo o Brasil com prazo de entrega garantido</p>
              </div>

              <div className="differential-card">
                <div className="differential-icon">🔒</div>
                <h4>Pagamento Seguro</h4>
                <p>Ambiente 100% protegido com as melhores tecnologias de segurança</p>
              </div>

              <div className="differential-card">
                <div className="differential-icon">💳</div>
                <h4>Múltiplas Formas de Pagamento</h4>
                <p>Parcelamento em até 12x, PIX, boleto e cartões de crédito e débito</p>
              </div>

              <div className="differential-card">
                <div className="differential-icon">🎁</div>
                <h4>Ofertas Exclusivas</h4>
                <p>Promoções imperdíveis e cupons de desconto para nossos clientes</p>
              </div>

              <div className="differential-card">
                <div className="differential-icon">🛡️</div>
                <h4>Garantia Estendida</h4>
                <p>Proteção adicional para seus produtos com garantia de fábrica</p>
              </div>

              <div className="differential-card">
                <div className="differential-icon">💬</div>
                <h4>Suporte Especializado</h4>
                <p>Equipe preparada para atender você em todos os canais</p>
              </div>

              <div className="differential-card">
                <div className="differential-icon">🔄</div>
                <h4>Troca Facilitada</h4>
                <p>Processo simples de troca e devolução em até 30 dias</p>
              </div>

              <div className="differential-card">
                <div className="differential-icon">⚡</div>
                <h4>Plataforma Moderna</h4>
                <p>Interface intuitiva e experiência de compra otimizada</p>
              </div>
            </div>
          </div>
        </section>

        <section className="about-cta">
          <h2>Faça Parte da Nossa História</h2>
          <p>
            Junte-se aos milhares de clientes satisfeitos que confiam na Vass para suas compras online.
          </p>
          <button className="cta-button" onClick={() => window.location.href = '/'}>
            Começar a Comprar
          </button>
        </section>
      </div>
    </div>
  );
};

export default About;
