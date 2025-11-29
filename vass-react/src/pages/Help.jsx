import React, { useState } from 'react';
import './Help.css';

const Help = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [openQuestions, setOpenQuestions] = useState({});

  const toggleQuestion = (id) => {
    setOpenQuestions(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const faqData = [
    {
      category: 'pedidos',
      title: 'Pedidos e Compras',
      icon: '📦',
      questions: [
        {
          id: 1,
          question: 'Como faço um pedido?',
          answer: 'Para fazer um pedido, navegue pelo site, escolha os produtos desejados e clique em "Adicionar ao Carrinho". Após selecionar todos os produtos, vá para o carrinho, revise os itens e clique em "Finalizar Compra". Você precisará estar logado em sua conta para concluir a compra.'
        },
        {
          id: 2,
          question: 'Como posso acompanhar meu pedido?',
          answer: 'Após fazer login, acesse "Meus Pedidos" no menu do usuário. Lá você encontrará todos os seus pedidos com informações detalhadas sobre o status, itens comprados e data de entrega estimada.'
        },
        {
          id: 3,
          question: 'Posso cancelar meu pedido?',
          answer: 'Sim, você pode cancelar seu pedido enquanto ele estiver com status "Pendente" ou "Processando". Entre em contato com nosso suporte através do telefone (11) 99999-9999 ou email contato@vasscommercev2.com para solicitar o cancelamento.'
        },
        {
          id: 4,
          question: 'Quanto tempo demora para processar meu pedido?',
          answer: 'Normalmente processamos pedidos em até 2 dias úteis. Após o processamento, o prazo de entrega varia de acordo com sua localização e a modalidade de frete escolhida.'
        }
      ]
    },
    {
      category: 'pagamento',
      title: 'Pagamento',
      icon: '💳',
      questions: [
        {
          id: 5,
          question: 'Quais formas de pagamento são aceitas?',
          answer: 'Aceitamos Cartão de Crédito (parcelamento em até 12x), Cartão de Débito, PIX (aprovação instantânea) e Boleto Bancário (vencimento em 3 dias úteis).'
        },
        {
          id: 6,
          question: 'Como funciona o parcelamento?',
          answer: 'Você pode parcelar suas compras em até 12x sem juros no cartão de crédito. O valor mínimo para parcelamento é de R$ 100,00. O parcelamento está disponível apenas para cartões de crédito.'
        },
        {
          id: 7,
          question: 'Posso usar cupom de desconto?',
          answer: 'Sim! Durante o checkout, você encontrará um campo para inserir seu cupom de desconto. Digite o código e clique em "Aplicar". O desconto será calculado automaticamente no valor total.'
        },
        {
          id: 8,
          question: 'O pagamento é seguro?',
          answer: 'Sim, utilizamos criptografia SSL/TLS e as melhores práticas de segurança para proteger suas informações de pagamento. Não armazenamos dados completos do cartão em nossos servidores.'
        }
      ]
    },
    {
      category: 'entrega',
      title: 'Entrega e Frete',
      icon: '🚚',
      questions: [
        {
          id: 9,
          question: 'Qual o prazo de entrega?',
          answer: 'O prazo de entrega varia de acordo com sua localização e pode ser verificado durante o checkout. Geralmente, entregas são realizadas entre 5 a 15 dias úteis após a confirmação do pagamento.'
        },
        {
          id: 10,
          question: 'O frete é grátis?',
          answer: 'Sim! Oferecemos frete grátis para todo o Brasil em todos os pedidos. Não há valor mínimo de compra.'
        },
        {
          id: 11,
          question: 'Como rastreio minha entrega?',
          answer: 'Após o envio do pedido, você receberá um código de rastreamento por e-mail. Use este código no site dos Correios ou da transportadora para acompanhar a entrega em tempo real.'
        },
        {
          id: 12,
          question: 'O que fazer se o produto não chegar?',
          answer: 'Se o prazo de entrega expirou e você não recebeu o produto, entre em contato imediatamente com nosso suporte. Trabalharemos para localizar o pedido ou enviar um novo produto.'
        }
      ]
    },
    {
      category: 'devolucao',
      title: 'Trocas e Devoluções',
      icon: '🔄',
      questions: [
        {
          id: 13,
          question: 'Qual é a política de devolução?',
          answer: 'Você pode solicitar a devolução de produtos em até 30 dias após o recebimento, desde que estejam em condições originais, sem uso e na embalagem original. Produtos personalizados não podem ser devolvidos.'
        },
        {
          id: 14,
          question: 'Como solicito uma troca?',
          answer: 'Entre em contato com nosso suporte informando o número do pedido e o motivo da troca. Enviaremos instruções sobre como proceder com a devolução do produto e envio do novo item.'
        },
        {
          id: 15,
          question: 'Quanto tempo leva para receber o reembolso?',
          answer: 'Após recebermos e aprovarmos a devolução, o reembolso é processado em até 7 dias úteis. O tempo para o valor aparecer na sua conta depende da operadora do cartão ou banco.'
        },
        {
          id: 16,
          question: 'Quem paga o frete da devolução?',
          answer: 'Se o produto apresentar defeito ou houver erro de envio, arcamos com os custos do frete de devolução. Em casos de arrependimento, o cliente é responsável pelo frete de retorno.'
        }
      ]
    },
    {
      category: 'conta',
      title: 'Conta e Cadastro',
      icon: '👤',
      questions: [
        {
          id: 17,
          question: 'Como crio uma conta?',
          answer: 'Clique em "Login" no menu superior e depois em "Criar conta". Preencha os dados solicitados (nome, e-mail, senha) e aceite os Termos de Uso e Política de Privacidade. Após o cadastro, você já pode fazer login e comprar.'
        },
        {
          id: 18,
          question: 'Esqueci minha senha, o que fazer?',
          answer: 'Na página de login, clique em "Esqueci minha senha". Digite seu e-mail cadastrado e enviaremos um código de 6 dígitos para redefinir sua senha.'
        },
        {
          id: 19,
          question: 'Como altero meus dados cadastrais?',
          answer: 'Atualmente, para alterar dados cadastrais, entre em contato com nosso suporte. Em breve, teremos uma área de perfil onde você poderá editar suas informações diretamente.'
        },
        {
          id: 20,
          question: 'Posso ter mais de uma conta?',
          answer: 'Recomendamos que você mantenha apenas uma conta por CPF/e-mail. Múltiplas contas podem causar problemas no processamento de pedidos e no histórico de compras.'
        }
      ]
    },
    {
      category: 'produtos',
      title: 'Produtos',
      icon: '📱',
      questions: [
        {
          id: 21,
          question: 'Os produtos têm garantia?',
          answer: 'Sim! Todos os produtos possuem garantia de fábrica. Além disso, oferecemos opção de garantia estendida para maior proteção do seu investimento.'
        },
        {
          id: 22,
          question: 'Como sei se o produto está disponível?',
          answer: 'A disponibilidade é mostrada na página de cada produto. Se o item estiver "Em estoque", você pode comprá-lo normalmente. Produtos esgotados são sinalizados e não podem ser adicionados ao carrinho.'
        },
        {
          id: 23,
          question: 'Posso fazer avaliação do produto?',
          answer: 'Sim! Após fazer login, vá até a página do produto e role até a seção de "Avaliações e Comentários". Você pode deixar uma avaliação com estrelas e comentário. Cada usuário pode fazer apenas uma avaliação por produto.'
        },
        {
          id: 24,
          question: 'Os preços podem mudar?',
          answer: 'Sim, os preços dos produtos podem variar de acordo com promoções, disponibilidade e condições de mercado. O preço válido é sempre o exibido no momento da finalização da compra.'
        }
      ]
    }
  ];

  const filteredFAQ = activeCategory === 'all' 
    ? faqData 
    : faqData.filter(cat => cat.category === activeCategory);

  return (
    <div className="help-page">
      <div className="container">
        <div className="help-hero">
          <h1>Central de Ajuda</h1>
          <p>Encontre respostas para as perguntas mais frequentes</p>
        </div>

        <div className="help-categories">
          <button 
            className={`category-btn ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCategory('all')}
          >
            📋 Todas
          </button>
          {faqData.map(category => (
            <button
              key={category.category}
              className={`category-btn ${activeCategory === category.category ? 'active' : ''}`}
              onClick={() => setActiveCategory(category.category)}
            >
              {category.icon} {category.title}
            </button>
          ))}
        </div>

        <div className="help-content">
          {filteredFAQ.map(category => (
            <section key={category.category} className="faq-category">
              <div className="category-header">
                <span className="category-icon">{category.icon}</span>
                <h2>{category.title}</h2>
              </div>

              <div className="questions-list">
                {category.questions.map(item => (
                  <div 
                    key={item.id} 
                    className={`question-item ${openQuestions[item.id] ? 'open' : ''}`}
                  >
                    <button 
                      className="question-header"
                      onClick={() => toggleQuestion(item.id)}
                    >
                      <span className="question-text">{item.question}</span>
                      <span className="toggle-icon">
                        {openQuestions[item.id] ? '−' : '+'}
                      </span>
                    </button>
                    {openQuestions[item.id] && (
                      <div className="question-answer">
                        <p>{item.answer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="help-contact">
          <h2>Não encontrou o que procurava?</h2>
          <p>Entre em contato com nosso suporte e teremos prazer em ajudá-lo!</p>
          <div className="contact-options">
            <div className="contact-card">
              <span className="contact-icon">📞</span>
              <h3>Telefone</h3>
              <p>(11) 99999-9999</p>
              <span className="contact-info">Seg-Sex: 9h às 18h</span>
            </div>
            <div className="contact-card">
              <span className="contact-icon">📧</span>
              <h3>E-mail</h3>
              <p>contato@vasscommercev2.com</p>
              <span className="contact-info">Resposta em até 24h</span>
            </div>
            <div className="contact-card">
              <span className="contact-icon">💬</span>
              <h3>WhatsApp</h3>
              <p>(11) 98888-8888</p>
              <span className="contact-info">Atendimento rápido</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Help;
