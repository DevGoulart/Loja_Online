# VassCommerceV2

E-commerce completo desenvolvido com React e Node.js, com sistema de autenticação, carrinho de compras, painel administrativo e múltiplas funcionalidades.

## 🚀 Funcionalidades

### Para Clientes
- **Catálogo de Produtos**: Navegação por categorias, produtos em destaque e busca
- **Detalhes do Produto**: Galeria de imagens e vídeos com zoom, avaliações de usuários
- **Carrinho de Compras**: Adicionar/remover produtos, aplicar cupons de desconto
- **Sistema de Autenticação**: Registro, login e recuperação de senha
- **Perfil do Usuário**: Gerenciar dados pessoais, endereço, senha e métodos de pagamento
- **Histórico de Pedidos**: Visualizar todos os pedidos realizados
- **Checkout**: Finalização de compra com múltiplas formas de pagamento
- **Modo Escuro/Claro**: Alternância de tema
- **Página de Ajuda/FAQ**: Suporte e perguntas frequentes

### Para Administradores
- **Painel Administrativo**: Gerenciamento completo da loja
- **Gerenciar Produtos**: Criar, editar e remover produtos
- **Galeria de Mídia**: Múltiplas imagens e vídeos por produto (suporte a YouTube)
- **Gerenciar Pedidos**: Visualizar e atualizar status dos pedidos
- **Gerenciar Cupons**: Criar cupons de desconto com regras personalizadas
- **Gerenciar Avaliações**: Aprovar ou remover avaliações de produtos
- **Dashboard**: Visão geral de vendas e estatísticas

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React 19.1.1** - Biblioteca JavaScript para interfaces
- **React Router DOM 6.20.0** - Roteamento de páginas
- **Context API** - Gerenciamento de estado global
- **CSS Modules** - Estilização componentizada
- **Vite 7.1.7** - Build tool e desenvolvimento

### Backend
- **Spring Boot 4.0.0** - Framework Java
- **Java 21** - Linguagem de programação
- **Hibernate 7.1.8** - ORM para JPA
- **Spring Security** - Autenticação e segurança
- **SQLite 3.50.3** - Banco de dados
- **Lombok** - Redução de boilerplate
- **Maven** - Gerenciamento de dependências

### Segurança
- **Spring Security** - Autenticação e autorização
- **BCrypt** - Criptografia de senhas
- **CORS** - Controle de acesso entre origens

## 📦 Instalação e Execução

### Pré-requisitos
- Node.js (versão 18 ou superior)
- Java 21 (já incluído no projeto em `oracleJdk-21/`)
- npm ou yarn

### 1. Clonar o Repositório

```powershell
git clone https://github.com/DevGoulart/Loja_Online.git
cd vass-react
```

### 2. Instalar Dependências do Frontend

```powershell
npm install
```

### 3. Iniciar a Aplicação

**Backend (API Spring Boot)**

No terminal PowerShell, execute:

```powershell
cd ..\ecommerce
$env:JAVA_HOME="c:\Users\User\Documents\Loja_Online\oracleJdk-21"
.\mvnw.cmd clean package -DskipTests
& "$env:JAVA_HOME\bin\java.exe" -jar target\ecommerce-0.0.1-SNAPSHOT.jar
```

A API estará disponível em: http://localhost:3001

**Frontend (React + Vite)**

Em outro terminal:

```powershell
cd vass-react
npm start
```

O site estará disponível em: http://localhost:5173 (ou outra porta se 5173 estiver ocupada)

### 4. Acessar a Aplicação

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001/api

## 🔧 Comandos Úteis

### Backend (Spring Boot)
```powershell
# Iniciar a API
cd ecommerce
$env:JAVA_HOME="c:\Users\User\Documents\Loja_Online\oracleJdk-21"
.\mvnw.cmd clean package -DskipTests
& "$env:JAVA_HOME\bin\java.exe" -jar target\ecommerce-0.0.1-SNAPSHOT.jar

# Compilar o projeto
.\mvnw.cmd clean package -DskipTests

# Executar testes
.\mvnw.cmd test
```

### Frontend (React)
```powershell
# Iniciar em desenvolvimento
npm start

# Build para produção
npm run build

# Preview do build
npm run preview
```

## 📁 Estrutura do Projeto

```
vass-react/
├── public/                 # Arquivos estáticos
├── ecommerce/              # Backend Spring Boot
│   ├── src/               # Código fonte Java
│   │   ├── main/
│   │   │   ├── java/      # Classes Java
│   │   │   └── resources/ # Configurações
│   │   └── test/          # Testes
│   ├── pom.xml            # Dependências Maven
│   └── mvnw.cmd           # Maven Wrapper
├── server/                 # Banco de dados
│   └── database.sqlite    # SQLite database
├── src/                    # Frontend React
│       ├── products.json  # Produtos
│       ├── users.json     # Usuários
│       ├── orders.json    # Pedidos
│       ├── carts.json     # Carrinhos
│       ├── coupons.json   # Cupons
│       └── password_resets.json
├── src/
│   ├── components/        # Componentes reutilizáveis
│   │   ├── Header.jsx     # Cabeçalho com navegação
│   │   ├── Footer.jsx     # Rodapé
│   │   ├── Modal.jsx      # Componente modal
│   │   └── ProductCard.jsx
│   ├── context/           # Context API
│   │   ├── AuthContext.jsx      # Autenticação
│   │   ├── CartContext.jsx      # Carrinho
│   │   ├── ThemeContext.jsx     # Tema
│   │   └── AdminAuthContext.jsx # Admin
│   ├── pages/             # Páginas da aplicação
│   │   ├── Home.jsx       # Página inicial
│   │   ├── ProductDetail.jsx # Detalhes do produto
│   │   ├── Cart.jsx       # Carrinho
│   │   ├── Checkout.jsx   # Finalização
│   │   ├── Login.jsx      # Login de usuário
│   │   ├── Register.jsx   # Cadastro
│   │   ├── Profile.jsx    # Perfil do usuário
│   │   ├── MyOrders.jsx   # Histórico de pedidos
│   │   ├── Admin.jsx      # Painel admin
│   │   ├── AdminLogin.jsx # Login admin
│   │   ├── Help.jsx       # FAQ/Ajuda
│   │   ├── About.jsx      # Sobre
│   │   └── ForgotPassword.jsx
│   ├── services/          # Serviços e API
│   │   └── api.js         # Chamadas HTTP
│   ├── App.jsx            # Componente principal
│   └── main.jsx           # Entry point
├── package.json
├── vite.config.js
└── README.md
```

## 🔐 Contas de Teste

### Usuário
- **Email**: user@example.com
- **Senha**: 123456

### Administrador
- **Email**: admin@example.com
- **Senha**: admin123

## 🎨 Características Especiais

### Sistema de Mídia para Produtos
- Suporte para múltiplas imagens por produto
- Integração com vídeos do YouTube (embed automático)
- Suporte para vídeos diretos (MP4, WebM)
- Galeria com thumbnails e navegação
- Zoom de imagem com lupa animada

### Sistema de Avaliações
- Avaliações com estrelas (1-5)
- Comentários de usuários
- Moderação via painel admin
- Média de avaliações por produto

### Sistema de Cupons
- Cupons de desconto percentual ou valor fixo
- Validação de data de validade
- Limite de uso por cupom
- Aplicação automática no checkout

### Animações e UX
- Transições suaves entre páginas
- Animações de entrada/saída (fade in/out)
- Loading states
- Feedback visual em ações do usuário
- Modo escuro/claro com persistência

## 🚀 Scripts Disponíveis

```powershell
npm start          # Inicia backend e frontend simultaneamente
npm run dev        # Inicia apenas o frontend (Vite)
npm run server     # Inicia apenas o backend (Express)
npm run build      # Build de produção
npm run preview    # Preview do build
npm run lint       # Lint do código
```

## 📝 API Endpoints

### Produtos
- `GET /api/products` - Listar todos os produtos
- `GET /api/products/:id` - Obter produto específico
- `POST /api/products` - Criar produto (admin)
- `PUT /api/products/:id` - Atualizar produto (admin)
- `DELETE /api/products/:id` - Remover produto (admin)

### Autenticação
- `POST /api/auth/register` - Registrar usuário
- `POST /api/auth/login` - Login de usuário
- `POST /api/auth/forgot-password` - Recuperar senha
- `POST /api/auth/reset-password` - Redefinir senha

### Pedidos
- `GET /api/orders` - Listar pedidos do usuário
- `POST /api/orders` - Criar novo pedido
- `PUT /api/orders/:id` - Atualizar status (admin)

### Cupons
- `GET /api/coupons` - Listar cupons (admin)
- `POST /api/coupons/validate` - Validar cupom
- `POST /api/coupons` - Criar cupom (admin)
- `DELETE /api/coupons/:id` - Remover cupom (admin)

### Usuários
- `PUT /api/users/update` - Atualizar perfil
- `POST /api/users/change-password` - Alterar senha

## 🔧 Configuração

### Variáveis de Ambiente
Crie um arquivo `.env` na raiz do projeto:

```env
VITE_API_URL=http://localhost:3001/api
```

### Porta do Servidor
O servidor backend roda na porta **3001** por padrão. Para alterar, edite o arquivo `server/index.js`:

```javascript
const PORT = process.env.PORT || 3001;
```

## 🐛 Solução de Problemas

### Porta em uso
Se a porta 3001 ou 5173 já estiver em uso:

```powershell
# Parar processos Node
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force

# Verificar processos na porta
netstat -ano | findstr :3001
netstat -ano | findstr :5173
```

### Erro ao instalar dependências
```powershell
# Limpar cache e reinstalar
npm cache clean --force
rm -r node_modules package-lock.json
npm install
```

## 📄 Licença

Este projeto é privado e foi desenvolvido para fins educacionais.

## 👨‍💻 Autor

**DevGoulart**
- GitHub: [@DevGoulart](https://github.com/DevGoulart)

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues e pull requests.

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

---

⭐ Desenvolvido com React e Node.js