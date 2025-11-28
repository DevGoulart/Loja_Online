# 🔐 Sistema de Autenticação Completo

## ✅ Funcionalidades Implementadas

### 📝 Criação de Conta (`/register`)
- Formulário completo de registro
- Validação de campos em tempo real
- Campos obrigatórios: Nome, Email, Senha, Confirmação de senha
- Campo opcional: Telefone (com máscara automática)
- Validações:
  - Email único no sistema
  - Senha mínima de 6 caracteres
  - Confirmação de senha
  - Formato de email válido
  - Máscara de telefone: (11) 99999-9999

### 🔑 Login (`/login`)
- Sistema de autenticação com backend
- Validação de credenciais
- Mensagens de erro claras
- Link para registro de conta
- Link para recuperação de senha
- Indicador de loading durante autenticação

### 🔓 Recuperação de Senha (`/forgot-password`)
Sistema completo em 3 etapas:

**Etapa 1: Solicitar Código**
- Usuário informa o email
- Sistema gera código de 6 dígitos
- Código válido por 15 minutos

**Etapa 2: Verificar Código**
- Usuário digita o código recebido
- Validação do código
- Código expirado é rejeitado

**Etapa 3: Nova Senha**
- Usuário define nova senha
- Confirmação de senha
- Senha é alterada com sucesso

### 🛡️ Segurança
- **Senhas com hash bcrypt** (10 rounds)
- **Tokens de recuperação** únicos e temporários
- **Validação de email único**
- **Códigos de 6 dígitos** para recuperação
- **Expiração de códigos** após 15 minutos
- **Sanitização de dados** de entrada

## 🚀 Como Usar

### 1. Iniciar o Servidor Backend

```bash
cd server
node index.js
```

O servidor estará disponível em `http://localhost:3001`

### 2. Iniciar o Frontend

```bash
npm run dev
```

O frontend estará disponível em `http://localhost:5173` ou `http://localhost:5174`

### 3. Testar o Sistema

#### **Criar Nova Conta**
1. Acesse `/register`
2. Preencha o formulário:
   - Nome: Seu nome completo
   - Email: seu@email.com
   - Telefone: (opcional) (11) 99999-9999
   - Senha: mínimo 6 caracteres
   - Confirmar Senha: mesma senha
3. Clique em "Criar Conta"
4. Você será redirecionado para a home logado

#### **Fazer Login**
1. Acesse `/login`
2. Digite email e senha
3. Clique em "Entrar"

Contas de teste disponíveis:
- **Admin**: `admin@vasscommercev2.com` / `admin123`
- **Cliente**: `cliente@email.com` / `123456`

#### **Recuperar Senha**
1. Acesse `/login`
2. Clique em "Esqueceu sua senha?"
3. Digite seu email
4. Copie o código de 6 dígitos (mostrado na resposta - apenas em desenvolvimento)
5. Digite o código
6. Defina sua nova senha
7. Faça login com a nova senha

## 📁 Estrutura de Arquivos

### Backend
```
server/
├── index.js                    # Servidor Express com todas as rotas
├── data/
│   ├── users.json             # Base de dados de usuários
│   └── password_resets.json   # Tokens de recuperação de senha
└── package.json
```

### Frontend
```
src/
├── pages/
│   ├── Login.jsx              # Página de login
│   ├── Login.css
│   ├── Register.jsx           # Página de registro
│   ├── Register.css
│   ├── ForgotPassword.jsx     # Página de recuperação de senha
│   └── ForgotPassword.css
├── context/
│   └── AuthContext.jsx        # Contexto de autenticação
└── App.jsx                     # Rotas da aplicação
```

## 🔗 Rotas da API

### Autenticação
- `POST /api/auth/register` - Criar nova conta
  ```json
  {
    "name": "Nome Completo",
    "email": "email@example.com",
    "password": "senha123",
    "phone": "(11) 99999-9999"
  }
  ```

- `POST /api/auth/login` - Fazer login
  ```json
  {
    "email": "email@example.com",
    "password": "senha123"
  }
  ```

### Recuperação de Senha
- `POST /api/auth/forgot-password` - Solicitar código
  ```json
  {
    "email": "email@example.com"
  }
  ```

- `POST /api/auth/verify-reset-code` - Verificar código
  ```json
  {
    "email": "email@example.com",
    "code": "123456"
  }
  ```

- `POST /api/auth/reset-password` - Redefinir senha
  ```json
  {
    "email": "email@example.com",
    "token": "token-recebido",
    "newPassword": "novaSenha123"
  }
  ```

## 🎨 Recursos de Design

- **Interface moderna** e responsiva
- **Validação em tempo real** com feedback visual
- **Estados de loading** para todas as operações
- **Mensagens de erro** claras e específicas
- **Mensagens de sucesso** para confirmar ações
- **Compatível com tema dark/light**
- **Máscaras automáticas** para campos de telefone
- **Animações suaves** e transições

## 📱 Responsividade

O sistema é totalmente responsivo e funciona em:
- 📱 Mobile (até 480px)
- 📱 Tablet (481px - 768px)
- 💻 Desktop (acima de 768px)

## ⚙️ Tecnologias Utilizadas

### Backend
- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **bcrypt** - Hash de senhas
- **crypto** - Geração de tokens
- **CORS** - Cross-Origin Resource Sharing

### Frontend
- **React** - Biblioteca UI
- **React Router** - Roteamento
- **Context API** - Gerenciamento de estado
- **CSS Modules** - Estilização

## 🔒 Segurança

### Senhas
- Todas as senhas são armazenadas com hash bcrypt (10 rounds)
- Nunca são expostas em respostas da API

### Códigos de Recuperação
- Gerados aleatoriamente (6 dígitos)
- Válidos por apenas 15 minutos
- Removidos após uso ou expiração

### Tokens
- Gerados com crypto.randomBytes (32 bytes)
- Únicos e não previsíveis
- Verificados no backend

## 🐛 Desenvolvimento

### Código de Recuperação em Desenvolvimento
Por conveniência no desenvolvimento, o código de recuperação é retornado na resposta da API.

**⚠️ REMOVER EM PRODUÇÃO!**

Em produção, o código deve ser enviado por:
- Email
- SMS
- Notificação push

### Logs
O servidor exibe logs no console para facilitar o debug:
```
🚀 Servidor rodando em http://localhost:3001
📦 API de produtos: http://localhost:3001/api/products
📋 API de pedidos: http://localhost:3001/api/orders
🎟️ API de cupons: http://localhost:3001/api/coupons
🔐 API de autenticação: http://localhost:3001/api/auth
```

## ✨ Próximos Passos

- [ ] Integração com serviço de email (SendGrid, AWS SES)
- [ ] SMS para códigos de recuperação
- [ ] Verificação de email no registro
- [ ] OAuth (Google, Facebook, GitHub)
- [ ] Autenticação de dois fatores (2FA)
- [ ] Perfil do usuário
- [ ] Histórico de logins
- [ ] Sessões JWT

## 📞 Suporte

Para problemas ou dúvidas:
1. Verifique se o servidor backend está rodando
2. Verifique se o frontend está acessando a URL correta da API
3. Confira os logs do servidor para erros
4. Verifique as mensagens de erro no console do navegador

---

**✨ Sistema 100% funcional e pronto para uso!**