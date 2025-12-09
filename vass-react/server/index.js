import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { body, validationResult } from 'express-validator';
import xss from 'xss-clean';
import hpp from 'hpp';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3001;

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: false,
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Muitas requisições deste IP, tente novamente mais tarde.'
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Muitas tentativas de login, tente novamente em 15 minutos.'
});

app.use(cors({
  origin: '*',
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.use('/api/', limiter);

app.use(hpp());

const DATA_DIR = join(__dirname, 'data');
const PRODUCTS_FILE = join(DATA_DIR, 'products.json');
const ORDERS_FILE = join(DATA_DIR, 'orders.json');
const COUPONS_FILE = join(DATA_DIR, 'coupons.json');
const USERS_FILE = join(DATA_DIR, 'users.json');
const PASSWORD_RESETS_FILE = join(DATA_DIR, 'password_resets.json');
const CARTS_FILE = join(DATA_DIR, 'carts.json');
async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}
async function readJSON(filePath, defaultValue = []) {
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return defaultValue;
  }
}
async function writeJSON(filePath, data) {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}
app.get('/api/products', async (req, res) => {
  try {
    const products = await readJSON(PRODUCTS_FILE, []);
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar produtos', status: 500 });
  }
});
app.get('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ 
        error: 'ID inválido',
        status: 400 
      });
    }

    const products = await readJSON(PRODUCTS_FILE, []);
    const product = products.find(p => p.id === id);
    
    if (!product) {
      return res.status(404).json({ 
        error: 'Produto não encontrado',
        status: 404 
      });
    }
    
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar produto', status: 500 });
  }
});
app.post('/api/products', async (req, res) => {
  try {
    // Validação básica
    if (!req.body.name || !req.body.price) {
      return res.status(400).json({ 
        error: 'Nome e preço são obrigatórios',
        status: 400 
      });
    }

    const products = await readJSON(PRODUCTS_FILE, []);
    const newProduct = {
      id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
      ...req.body,
      createdAt: new Date().toISOString()
    };
    products.push(newProduct);
    await writeJSON(PRODUCTS_FILE, products);
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar produto', status: 500 });
  }
});
app.put('/api/products/:id', async (req, res) => {
  try {
    const products = await readJSON(PRODUCTS_FILE, []);
    const index = products.findIndex(p => p.id === parseInt(req.params.id));
    if (index === -1) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    products[index] = {
      ...products[index],
      ...req.body,
      id: products[index].id,
      updatedAt: new Date().toISOString()
    };
    await writeJSON(PRODUCTS_FILE, products);
    res.json(products[index]);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar produto' });
  }
});
app.delete('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ 
        error: 'ID inválido',
        status: 400 
      });
    }

    const products = await readJSON(PRODUCTS_FILE, []);
    const filteredProducts = products.filter(p => p.id !== id); 
    
    if (products.length === filteredProducts.length) {
      return res.status(404).json({ 
        error: 'Produto não encontrado',
        status: 404 
      });
    }
    
    await writeJSON(PRODUCTS_FILE, filteredProducts);
    res.status(200).json({ message: 'Produto removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover produto', status: 500 });
  }
});
app.get('/api/orders', async (req, res) => {
  try {
    const orders = await readJSON(ORDERS_FILE, []);
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar pedidos' });
  }
});
app.get('/api/orders/:id', async (req, res) => {
  try {
    const orders = await readJSON(ORDERS_FILE, []);
    const order = orders.find(o => o.id === parseInt(req.params.id));
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar pedido' });
  }
});
app.post('/api/orders', async (req, res) => {
  try {
    console.log('📦 Recebendo pedido');
    
    let items = req.body.items;
    if (!Array.isArray(items)) {
      items = Object.values(items);
    }
    
    const orders = await readJSON(ORDERS_FILE, []);
    const products = await readJSON(PRODUCTS_FILE, []);
    
    const newOrder = {
      id: orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 1,
      ...req.body,
      items: items,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    
    console.log('✅ Pedido ID:', newOrder.id);
    
    for (const item of items) {
      const productIndex = products.findIndex(p => p.id === item.productId);
      if (productIndex !== -1) {
        products[productIndex].stock = Math.max(0, products[productIndex].stock - item.quantity);
      }
    }
    await writeJSON(PRODUCTS_FILE, products);
    
    orders.push(newOrder);
    await writeJSON(ORDERS_FILE, orders);

    if (req.body.coupon) {
      const coupons = await readJSON(COUPONS_FILE, []);
      const couponIndex = coupons.findIndex(c => c.code === req.body.coupon);
      
      if (couponIndex !== -1) {
        coupons[couponIndex].usedCount = (coupons[couponIndex].usedCount || 0) + 1;
        
        if (coupons[couponIndex].usageLimit && 
            coupons[couponIndex].usedCount >= coupons[couponIndex].usageLimit) {
          coupons[couponIndex].active = false;
        }
        
        await writeJSON(COUPONS_FILE, coupons);
      }
    }

    console.log('✅ Salvo com sucesso');
    res.status(201).json(newOrder);
  } catch (error) {
    console.error('❌ Erro:', error.message);
    res.status(500).json({ error: 'Erro ao criar pedido', details: error.message });
  }
});
app.put('/api/orders/:id', async (req, res) => {
  try {
    const orders = await readJSON(ORDERS_FILE, []);
    const index = orders.findIndex(o => o.id === parseInt(req.params.id));
    if (index === -1) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    orders[index] = {
      ...orders[index],
      ...req.body,
      id: orders[index].id,
      updatedAt: new Date().toISOString()
    };
    await writeJSON(ORDERS_FILE, orders);
    res.json(orders[index]);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar pedido' });
  }
});

app.delete('/api/orders/:id', async (req, res) => {
  try {
    const orders = await readJSON(ORDERS_FILE, []);
    const filteredOrders = orders.filter(o => o.id !== parseInt(req.params.id));
    
    if (orders.length === filteredOrders.length) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }
    
    await writeJSON(ORDERS_FILE, filteredOrders);
    res.json({ message: 'Pedido deletado com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao deletar pedido' });
  }
});

app.get('/api/coupons', async (req, res) => {
  try {
    const coupons = await readJSON(COUPONS_FILE, []);
    res.json(coupons);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar cupons' });
  }
});

app.get('/api/coupons/:code', async (req, res) => {
  try {
    const coupons = await readJSON(COUPONS_FILE, []);
    const coupon = coupons.find(c => c.code === req.params.code.toUpperCase() && c.active);
    if (!coupon) {
      return res.status(404).json({ error: 'Cupom não encontrado ou inativo' });
    }
    res.json(coupon);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar cupom' });
  }
});

app.post('/api/coupons', async (req, res) => {
  try {
    const coupons = await readJSON(COUPONS_FILE, []);
    const newCoupon = {
      id: coupons.length > 0 ? Math.max(...coupons.map(c => c.id)) + 1 : 1,
      ...req.body,
      code: req.body.code.toUpperCase(),
      createdAt: new Date().toISOString()
    };
    coupons.push(newCoupon);
    await writeJSON(COUPONS_FILE, coupons);
    res.status(201).json(newCoupon);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar cupom' });
  }
});

app.put('/api/coupons/:id', async (req, res) => {
  try {
    const coupons = await readJSON(COUPONS_FILE, []);
    const index = coupons.findIndex(c => c.id === parseInt(req.params.id));
    if (index === -1) {
      return res.status(404).json({ error: 'Cupom não encontrado' });
    }
    coupons[index] = {
      ...coupons[index],
      ...req.body,
      id: coupons[index].id,
      updatedAt: new Date().toISOString()
    };
    await writeJSON(COUPONS_FILE, coupons);
    res.json(coupons[index]);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar cupom' });
  }
});

app.delete('/api/coupons/:id', async (req, res) => {
  try {
    const coupons = await readJSON(COUPONS_FILE, []);
    const filteredCoupons = coupons.filter(c => c.id !== parseInt(req.params.id));
    await writeJSON(COUPONS_FILE, filteredCoupons);
    res.json({ message: 'Cupom deletado com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao deletar cupom' });
  }
});

app.get('/api/cart/:userId', async (req, res) => {
  try {
    const carts = await readJSON(CARTS_FILE, []);
    const userCart = carts.find(c => c.userId === parseInt(req.params.userId));
    res.json(userCart?.items || []);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar carrinho' });
  }
});

app.post('/api/cart/:userId', async (req, res) => {
  try {
    const carts = await readJSON(CARTS_FILE, []);
    const cartIndex = carts.findIndex(c => c.userId === parseInt(req.params.userId));
    
    if (cartIndex === -1) {
      carts.push({
        userId: parseInt(req.params.userId),
        items: req.body.items,
        updatedAt: new Date().toISOString()
      });
    } else {
      carts[cartIndex].items = req.body.items;
      carts[cartIndex].updatedAt = new Date().toISOString();
    }
    
    await writeJSON(CARTS_FILE, carts);
    res.json({ message: 'Carrinho atualizado com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao atualizar carrinho' });
  }
});

app.delete('/api/cart/:userId', async (req, res) => {
  try {
    const carts = await readJSON(CARTS_FILE, []);
    const filteredCarts = carts.filter(c => c.userId !== parseInt(req.params.userId));
    await writeJSON(CARTS_FILE, filteredCarts);
    res.json({ message: 'Carrinho limpo com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao limpar carrinho' });
  }
});

app.post('/api/auth/register', 
  authLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Email inválido'),
    body('password').isLength({ min: 6 }).withMessage('Senha deve ter pelo menos 6 caracteres'),
    body('name').trim().isLength({ min: 2 }).withMessage('Nome deve ter pelo menos 2 caracteres'),
    body('phone').optional().matches(/^\(\d{2}\)\s\d{4,5}-\d{4}$/).withMessage('Formato de telefone inválido')
  ],
  async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { name, email, password, phone } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
    }
    
    const users = await readJSON(USERS_FILE, []);
    const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (existingUser) {
      return res.status(400).json({ error: 'Email já cadastrado' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newUser = {
      id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      phone: phone || '',
      role: 'customer',
      createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    await writeJSON(USERS_FILE, users);
    
    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Erro no registro:', error);
    res.status(500).json({ error: 'Erro ao criar conta' });
  }
});

app.post('/api/auth/login',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail().withMessage('Email inválido'),
    body('password').notEmpty().withMessage('Senha é obrigatória')
  ],
  async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }
    
    const users = await readJSON(USERS_FILE, []);
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }
    
    const validPassword = await bcrypt.compare(password, user.password);
    
    if (!validPassword) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }
    
    const { password: _, ...userWithoutPassword } = user;
    res.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ error: 'Erro ao fazer login' });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email é obrigatório' });
    }
    
    const users = await readJSON(USERS_FILE, []);
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      // Por segurança, retorna sucesso mesmo se o email não existir
      return res.json({ success: true, message: 'Se o email existir, você receberá um código de recuperação' });
    }
    
    // Gerar código de 6 dígitos
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const resetToken = crypto.randomBytes(32).toString('hex');
    
    const resets = await readJSON(PASSWORD_RESETS_FILE, []);
    
    // Remover códigos antigos do mesmo email
    const filteredResets = resets.filter(r => r.email !== email);
    
    filteredResets.push({
      email,
      code: resetCode,
      token: resetToken,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 minutos
      createdAt: new Date().toISOString()
    });
    
    await writeJSON(PASSWORD_RESETS_FILE, filteredResets);
    
    // Em produção, você enviaria o código por email
    // Por enquanto, retornamos o código na resposta (apenas para desenvolvimento)
    res.json({ 
      success: true, 
      message: 'Código de recuperação gerado',
      // REMOVER EM PRODUÇÃO:
      resetCode: resetCode // Apenas para desenvolvimento
    });
  } catch (error) {
    console.error('Erro ao solicitar recuperação:', error);
    res.status(500).json({ error: 'Erro ao processar solicitação' });
  }
});

app.post('/api/auth/verify-reset-code', async (req, res) => {
  try {
    const { email, code } = req.body;
    
    if (!email || !code) {
      return res.status(400).json({ error: 'Email e código são obrigatórios' });
    }
    
    const resets = await readJSON(PASSWORD_RESETS_FILE, []);
    const reset = resets.find(r => 
      r.email.toLowerCase() === email.toLowerCase() && 
      r.code === code
    );
    
    if (!reset) {
      return res.status(400).json({ error: 'Código inválido' });
    }
    
    if (new Date(reset.expiresAt) < new Date()) {
      return res.status(400).json({ error: 'Código expirado. Solicite um novo código' });
    }
    
    res.json({ success: true, token: reset.token });
  } catch (error) {
    console.error('Erro ao verificar código:', error);
    res.status(500).json({ error: 'Erro ao verificar código' });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { email, token, newPassword } = req.body;
    
    if (!email || !token || !newPassword) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
    }
    
    const resets = await readJSON(PASSWORD_RESETS_FILE, []);
    const reset = resets.find(r => 
      r.email.toLowerCase() === email.toLowerCase() && 
      r.token === token
    );
    
    if (!reset) {
      return res.status(400).json({ error: 'Token inválido' });
    }
    
    if (new Date(reset.expiresAt) < new Date()) {
      return res.status(400).json({ error: 'Token expirado. Solicite um novo código' });
    }
    
    const users = await readJSON(USERS_FILE, []);
    const userIndex = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    users[userIndex].password = hashedPassword;
    users[userIndex].updatedAt = new Date().toISOString();
    
    await writeJSON(USERS_FILE, users);
    
    // Remover o token usado
    const filteredResets = resets.filter(r => r.token !== token);
    await writeJSON(PASSWORD_RESETS_FILE, filteredResets);
    
    res.json({ success: true, message: 'Senha alterada com sucesso' });
  } catch (error) {
    console.error('Erro ao redefinir senha:', error);
    res.status(500).json({ error: 'Erro ao redefinir senha' });
  }
});

// Atualizar dados do usuário
app.put('/api/users/update', async (req, res) => {
  try {
    const { userId, ...updateData } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'ID do usuário é obrigatório' });
    }
    
    const users = await readJSON(USERS_FILE, []);
    const userIndex = users.findIndex(u => u.id === parseInt(userId));
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    // Se estiver atualizando email, verificar se já existe
    if (updateData.email && updateData.email !== users[userIndex].email) {
      const emailExists = users.some(u => u.email.toLowerCase() === updateData.email.toLowerCase() && u.id !== parseInt(userId));
      if (emailExists) {
        return res.status(400).json({ error: 'Este email já está em uso' });
      }
    }
    
    // Atualizar dados do usuário (sem alterar senha)
    users[userIndex] = {
      ...users[userIndex],
      ...updateData,
      id: users[userIndex].id,
      password: users[userIndex].password, // Manter senha original
      updatedAt: new Date().toISOString()
    };
    
    await writeJSON(USERS_FILE, users);
    
    const { password: _, ...userWithoutPassword } = users[userIndex];
    res.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    res.status(500).json({ error: 'Erro ao atualizar dados do usuário' });
  }
});

// Alterar senha do usuário
app.post('/api/users/change-password', async (req, res) => {
  try {
    const { userId, currentPassword, newPassword } = req.body;
    
    if (!userId || !currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'A nova senha deve ter pelo menos 6 caracteres' });
    }
    
    const users = await readJSON(USERS_FILE, []);
    const userIndex = users.findIndex(u => u.id === parseInt(userId));
    
    if (userIndex === -1) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    // Verificar senha atual
    const validPassword = await bcrypt.compare(currentPassword, users[userIndex].password);
    
    if (!validPassword) {
      return res.status(401).json({ error: 'Senha atual incorreta' });
    }
    
    // Hash da nova senha
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    users[userIndex].password = hashedPassword;
    users[userIndex].updatedAt = new Date().toISOString();
    
    await writeJSON(USERS_FILE, users);
    
    res.json({ success: true, message: 'Senha alterada com sucesso' });
  } catch (error) {
    console.error('Erro ao alterar senha:', error);
    res.status(500).json({ error: 'Erro ao alterar senha' });
  }
});

async function startServer() {
  await ensureDataDir();
  app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    console.log(`📦 API de produtos: http://localhost:${PORT}/api/products`);
    console.log(`📋 API de pedidos: http://localhost:${PORT}/api/orders`);
    console.log(`🎟️ API de cupons: http://localhost:${PORT}/api/coupons`);
    console.log(`🔐 API de autenticação: http://localhost:${PORT}/api/auth`);
  });
}

// Middleware para rotas não encontradas (404)
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Rota não encontrada',
    status: 404,
    path: req.path 
  });
});

// Middleware de tratamento de erros global
app.use((err, req, res, next) => {
  console.error('Erro:', err);
  
  const status = err.status || 500;
  const message = err.message || 'Erro interno do servidor';
  
  res.status(status).json({
    error: message,
    status: status,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

startServer();