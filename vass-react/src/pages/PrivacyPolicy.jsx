import React from 'react';
import './PrivacyPolicy.css';

const PrivacyPolicy = () => {
  return (
    <div className="legal-page">
      <div className="container">
        <div className="legal-header">
          <h1>Política de Privacidade</h1>
          <p className="last-updated">Última atualização: 29 de novembro de 2025</p>
        </div>

        <div className="legal-content">
          <section className="legal-section">
            <h2>1. Informações que Coletamos</h2>
            <p>
              A Vass coleta informações para fornecer melhores serviços a todos os nossos usuários. 
              Coletamos informações das seguintes formas:
            </p>
            <ul>
              <li><strong>Informações que você nos fornece:</strong> Nome, e-mail, telefone, endereço de entrega e informações de pagamento quando você cria uma conta ou faz uma compra.</li>
              <li><strong>Informações de uso:</strong> Coletamos informações sobre como você usa nossos serviços, como produtos visualizados, páginas visitadas e ações realizadas.</li>
              <li><strong>Informações do dispositivo:</strong> Coletamos informações específicas do dispositivo, como modelo de hardware, versão do sistema operacional e navegador.</li>
              <li><strong>Cookies e tecnologias similares:</strong> Usamos cookies e tecnologias semelhantes para melhorar sua experiência de navegação.</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>2. Como Usamos as Informações</h2>
            <p>Usamos as informações coletadas para:</p>
            <ul>
              <li>Processar e entregar seus pedidos</li>
              <li>Fornecer suporte ao cliente e responder suas perguntas</li>
              <li>Melhorar nossos serviços e desenvolver novos recursos</li>
              <li>Enviar comunicações relacionadas aos seus pedidos</li>
              <li>Enviar ofertas e promoções (com seu consentimento)</li>
              <li>Prevenir fraudes e garantir a segurança</li>
              <li>Cumprir obrigações legais</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>3. Compartilhamento de Informações</h2>
            <p>
              Não vendemos suas informações pessoais. Podemos compartilhar suas informações apenas nas seguintes circunstâncias:
            </p>
            <ul>
              <li><strong>Com seu consentimento:</strong> Compartilharemos informações pessoais quando você nos autorizar.</li>
              <li><strong>Com prestadores de serviços:</strong> Compartilhamos com empresas que fornecem serviços em nosso nome (processamento de pagamentos, entrega de produtos).</li>
              <li><strong>Por razões legais:</strong> Compartilharemos se acreditarmos que o acesso, uso, preservação ou divulgação das informações é necessário para cumprir leis aplicáveis.</li>
              <li><strong>Em caso de fusão ou aquisição:</strong> Se a Vass for envolvida em uma fusão, aquisição ou venda de ativos.</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>4. Segurança dos Dados</h2>
            <p>
              Implementamos medidas de segurança adequadas para proteger suas informações contra acesso não autorizado, 
              alteração, divulgação ou destruição. Usamos criptografia SSL/TLS para proteger dados sensíveis durante a 
              transmissão e mantemos controles de segurança física e eletrônica.
            </p>
          </section>

          <section className="legal-section">
            <h2>5. Seus Direitos</h2>
            <p>Você tem os seguintes direitos em relação aos seus dados pessoais:</p>
            <ul>
              <li><strong>Acesso:</strong> Solicitar acesso às suas informações pessoais</li>
              <li><strong>Correção:</strong> Solicitar a correção de informações imprecisas</li>
              <li><strong>Exclusão:</strong> Solicitar a exclusão de suas informações pessoais</li>
              <li><strong>Portabilidade:</strong> Solicitar a transferência de suas informações</li>
              <li><strong>Objeção:</strong> Opor-se ao processamento de suas informações</li>
              <li><strong>Revogação de consentimento:</strong> Retirar seu consentimento a qualquer momento</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>6. Retenção de Dados</h2>
            <p>
              Mantemos suas informações pessoais apenas pelo tempo necessário para cumprir as finalidades descritas 
              nesta política, a menos que um período de retenção mais longo seja exigido ou permitido por lei.
            </p>
          </section>

          <section className="legal-section">
            <h2>7. Cookies</h2>
            <p>
              Usamos cookies e tecnologias similares para melhorar sua experiência. Você pode configurar seu navegador 
              para recusar todos os cookies ou indicar quando um cookie está sendo enviado. No entanto, alguns recursos 
              do site podem não funcionar adequadamente sem cookies.
            </p>
          </section>

          <section className="legal-section">
            <h2>8. Privacidade de Crianças</h2>
            <p>
              Nossos serviços não são direcionados a menores de 18 anos. Não coletamos intencionalmente informações 
              pessoais de crianças. Se descobrirmos que coletamos informações de uma criança sem o consentimento parental, 
              tomaremos medidas para remover essas informações.
            </p>
          </section>

          <section className="legal-section">
            <h2>9. Alterações nesta Política</h2>
            <p>
              Podemos atualizar esta Política de Privacidade periodicamente. Notificaremos você sobre quaisquer alterações 
              publicando a nova Política de Privacidade nesta página e atualizando a data da "Última atualização".
            </p>
          </section>

          <section className="legal-section">
            <h2>10. Contato</h2>
            <p>
              Se você tiver dúvidas sobre esta Política de Privacidade ou sobre nossas práticas de privacidade, 
              entre em contato conosco:
            </p>
            <ul>
              <li><strong>E-mail:</strong> privacidade@vasscommercev2.com</li>
              <li><strong>Telefone:</strong> (11) 99999-9999</li>
              <li><strong>Endereço:</strong> Rua Exemplo, 123 - Centro - São Paulo/SP - CEP: 01234-567</li>
            </ul>
          </section>

          <section className="legal-section">
            <h2>11. Lei Aplicável</h2>
            <p>
              Esta Política de Privacidade é regida pelas leis brasileiras, incluindo a Lei Geral de Proteção de Dados 
              (LGPD - Lei nº 13.709/2018).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
