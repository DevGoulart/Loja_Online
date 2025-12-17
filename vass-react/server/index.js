import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { body, validationResult } from 'express-validator';
import hpp from 'hpp';
import { getDB, initDB } from './database.js';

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

// ==================== PRODUTOS ====================

app.get('/api/products', async (req, res) => {
  try {
    const db = await getDB();
    const products = await db.all(`
      SELECT p.*, 
        GROUP_CONCAT(DISTINCT pi.id || ':' || pi.imageUrl || ':' || pi.displayOrder) as images,
        GROUP_CONCAT(DISTINCT pv.id || ':' || pv.videoUrl || ':' || pv.displayOrder) as videos
      FROM products p
      LEFT JOIN product_images pi ON p.id = pi.productId
      LEFT JOIN product_videos pv ON p.id = pv.productId
      GROUP BY p.id
      ORDER BY p.createdAt DESC
    `);

    // Formatar produtos com imagens e vídeos
    const formattedProducts = products.map(product => {
      const images = {};
      const videos = {};

      if (product.images) {
        product.images.split(',').forEach(img => {
          const [id, url, order] = img.split(':');
          images[order] = url;
        });
      }

      if (product.videos) {
        product.videos.split(',').forEach(vid => {
          const [id, url, order] = vid.split(':');
          videos[order] = url;
        });
      }

      const { images: _, videos: __, ...productData } = product;
      return {
        ...productData,
        images,
        videos,
        featured: Boolean(productData.featured)
      };
    });

    res.status(200).json(formattedProducts);
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    res.status(500).json({ error: 'Erro ao buscar produtos', status: 500 });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ error: 'ID inválido', status: 400 });
    }

    const db = await getDB();
    const product = await db.get('SELECT * FROM products WHERE id = ?', [id]);
    
    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado', status: 404 });
    }

    // Buscar imagens e vídeos
    const images = await db.all('SELECT * FROM product_images WHERE productId = ? ORDER BY displayOrder', [id]);
    const videos = await db.all('SELECT * FROM product_videos WHERE productId = ? ORDER BY displayOrder', [id]);

    const imagesObj = {};
    images.forEach((img, index) => {
      imagesObj[img.displayOrder || index] = img.imageUrl;
    });

    const videosObj = {};
    videos.forEach((vid, index) => {
      videosObj[vid.displayOrder || index] = vid.videoUrl;
    });

    res.json({
      ...product,
      images: imagesObj,
      videos: videosObj,
      featured: Boolean(product.featured)
    });
  } catch (error) {
    console.error('Erro ao buscar produto:', error);
    res.status(500).json({ error: 'Erro ao buscar produto', status: 500 });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    if (!req.body.name || !req.body.price) {
      return res.status(400).json({ error: 'Nome e preço são obrigatórios', status: 400 });
    }

    const db = await getDB();
    const result = await db.run(
      `INSERT INTO products (name, description, price, image, category, stock, featured, discount, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.body.name,
        req.body.description || '',
        req.body.price,
        req.body.image || '',
        req.body.category || '',
        req.body.stock || 0,
        req.body.featured ? 1 : 0,
        req.body.discount || 0,
        new Date().toISOString(),
        new Date().toISOString()
      ]
    );

    // Inserir imagens se fornecidas
    if (req.body.images && typeof req.body.images === 'object') {
      for (const [order, imageUrl] of Object.entries(req.body.images)) {
        await db.run(
          'INSERT INTO product_images (productId, imageUrl, displayOrder) VALUES (?, ?, ?)',
          [result.lastID, imageUrl, parseInt(order)]
        );
      }
    }

    // Inserir vídeos se fornecidos
    if (req.body.videos && typeof req.body.videos === 'object') {
      for (const [order, videoUrl] of Object.entries(req.body.videos)) {
        await db.run(
          'INSERT INTO product_videos (productId, videoUrl, displayOrder) VALUES (?, ?, ?)',
          [result.lastID, videoUrl, parseInt(order)]
        );
      }
    }

    const newProduct = await db.get('SELECT * FROM products WHERE id = ?', [result.lastID]);
    res.status(201).json({ ...newProduct, featured: Boolean(newProduct.featured) });
  } catch (error) {
    console.error('Erro ao criar produto:', error);
    res.status(500).json({ error: 'Erro ao criar produto', status: 500 });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const db = await getDB();
    
    const product = await db.get('SELECT * FROM products WHERE id = ?', [id]);
    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    await db.run(
      `UPDATE products SET 
        name = ?, description = ?, price = ?, image = ?, category = ?, 
        stock = ?, featured = ?, discount = ?, updatedAt = ?
       WHERE id = ?`,
      [
        req.body.name || product.name,
        req.body.description !== undefined ? req.body.description : product.description,
        req.body.price !== undefined ? req.body.price : product.price,
        req.body.image !== undefined ? req.body.image : product.image,
        req.body.category !== undefined ? req.body.category : product.category,
        req.body.stock !== undefined ? req.body.stock : product.stock,
        req.body.featured !== undefined ? (req.body.featured ? 1 : 0) : product.featured,
        req.body.discount !== undefined ? req.body.discount : product.discount,
        new Date().toISOString(),
        id
      ]
    );

    // Atualizar imagens se fornecidas
    if (req.body.images && typeof req.body.images === 'object') {
      await db.run('DELETE FROM product_images WHERE productId = ?', [id]);
      for (const [order, imageUrl] of Object.entries(req.body.images)) {
        await db.run(
          'INSERT INTO product_images (productId, imageUrl, displayOrder) VALUES (?, ?, ?)',
          [id, imageUrl, parseInt(order)]
        );
      }
    }

    // Atualizar vídeos se fornecidos
    if (req.body.videos && typeof req.body.videos === 'object') {
      await db.run('DELETE FROM product_videos WHERE productId = ?', [id]);
      for (const [order, videoUrl] of Object.entries(req.body.videos)) {
        await db.run(
          'INSERT INTO product_videos (productId, videoUrl, displayOrder) VALUES (?, ?, ?)',
          [id, videoUrl, parseInt(order)]
        );
      }
    }

    const updatedProduct = await db.get('SELECT * FROM products WHERE id = ?', [id]);
    res.json({ ...updatedProduct, featured: Boolean(updatedProduct.featured) });
  } catch (error) {
    console.error('Erro ao atualizar produto:', error);
    res.status(500).json({ error: 'Erro ao atualizar produto' });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({ error: 'ID inválido', status: 400 });
    }

    const db = await getDB();
    const product = await db.get('SELECT * FROM products WHERE id = ?', [id]);
    
    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado', status: 404 });
    }

    await db.run('DELETE FROM products WHERE id = ?', [id]);
    res.status(200).json({ message: 'Produto removido com sucesso' });
  } catch (error) {
    console.error('Erro ao remover produto:', error);
    res.status(500).json({ error: 'Erro ao remover produto', status: 500 });
  }
});

// ==================== PEDIDOS ====================

app.get('/api/orders', async (req, res) => {
  try {
    const db = await getDB();
    const orders = await db.all('SELECT * FROM orders ORDER BY createdAt DESC');
    
    // Buscar itens de cada pedido
    const ordersWithItems = await Promise.all(
      orders.map(async (order) => {
        const items = await db.all('SELECT * FROM order_items WHERE orderId = ?', [order.id]);
        return {
          ...order,
          items,
          shippingAddress: order.shippingAddress ? JSON.parse(order.shippingAddress) : null
        };
      })
    );

    res.json(ordersWithItems);
  } catch (error) {
    console.error('Erro ao buscar pedidos:', error);
    res.status(500).json({ error: 'Erro ao buscar pedidos' });
  }
});

app.get('/api/orders/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const db = await getDB();
    
    const order = await db.get('SELECT * FROM orders WHERE id = ?', [id]);
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    const items = await db.all('SELECT * FROM order_items WHERE orderId = ?', [id]);
    
    res.json({
      ...order,
      items,
      shippingAddress: order.shippingAddress ? JSON.parse(order.shippingAddress) : null
    });
  } catch (error) {
    console.error('Erro ao buscar pedido:', error);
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

    const db = await getDB();
    
    // Criar o pedido
    const result = await db.run(
      `INSERT INTO orders (userId, total, status, paymentMethod, shippingAddress, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.body.userId,
        req.body.total,
        'pending',
        req.body.paymentMethod || '',
        JSON.stringify(req.body.shippingAddress),
        new Date().toISOString(),
        new Date().toISOString()
      ]
    );

    const orderId = result.lastID;
    console.log('✅ Pedido ID:', orderId);

    // Inserir itens do pedido e atualizar estoque
    for (const item of items) {
      await db.run(
        `INSERT INTO order_items (orderId, productId, productName, quantity, price)
         VALUES (?, ?, ?, ?, ?)`,
        [orderId, item.productId, item.productName, item.quantity, item.price]
      );

      // Atualizar estoque
      await db.run(
        'UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?',
        [item.quantity, item.productId]
      );
    }

    // Processar cupom se fornecido
    if (req.body.coupon) {
      const coupon = await db.get('SELECT * FROM coupons WHERE code = ? AND active = 1', [req.body.coupon]);
      
      if (coupon) {
        await db.run(
          'UPDATE coupons SET usedCount = usedCount + 1 WHERE id = ?',
          [coupon.id]
        );

        // Desativar cupom se atingir o limite
        if (coupon.usageLimit && (coupon.usedCount + 1) >= coupon.usageLimit) {
          await db.run('UPDATE coupons SET active = 0 WHERE id = ?', [coupon.id]);
        }
      }
    }

    const newOrder = await db.get('SELECT * FROM orders WHERE id = ?', [orderId]);
    const orderItems = await db.all('SELECT * FROM order_items WHERE orderId = ?', [orderId]);

    console.log('✅ Salvo com sucesso');
    res.status(201).json({
      ...newOrder,
      items: orderItems,
      shippingAddress: newOrder.shippingAddress ? JSON.parse(newOrder.shippingAddress) : null
    });
  } catch (error) {
    console.error('❌ Erro:', error.message);
    res.status(500).json({ error: 'Erro ao criar pedido', details: error.message });
  }
});

app.put('/api/orders/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const db = await getDB();
    
    const order = await db.get('SELECT * FROM orders WHERE id = ?', [id]);
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    await db.run(
      `UPDATE orders SET status = ?, updatedAt = ? WHERE id = ?`,
      [req.body.status || order.status, new Date().toISOString(), id]
    );

    const updatedOrder = await db.get('SELECT * FROM orders WHERE id = ?', [id]);
    const items = await db.all('SELECT * FROM order_items WHERE orderId = ?', [id]);

    res.json({
      ...updatedOrder,
      items,
      shippingAddress: updatedOrder.shippingAddress ? JSON.parse(updatedOrder.shippingAddress) : null
    });
  } catch (error) {
    console.error('Erro ao atualizar pedido:', error);
    res.status(500).json({ error: 'Erro ao atualizar pedido' });
  }
});

app.delete('/api/orders/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const db = await getDB();
    
    const order = await db.get('SELECT * FROM orders WHERE id = ?', [id]);
    if (!order) {
      return res.status(404).json({ error: 'Pedido não encontrado' });
    }

    await db.run('DELETE FROM orders WHERE id = ?', [id]);
    res.json({ message: 'Pedido deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar pedido:', error);
    res.status(500).json({ error: 'Erro ao deletar pedido' });
  }
});

// ==================== CUPONS ====================

app.get('/api/coupons', async (req, res) => {
  try {
    const db = await getDB();
    const coupons = await db.all('SELECT * FROM coupons ORDER BY createdAt DESC');
    const formattedCoupons = coupons.map(c => ({ ...c, active: Boolean(c.active) }));
    res.json(formattedCoupons);
  } catch (error) {
    console.error('Erro ao buscar cupons:', error);
    res.status(500).json({ error: 'Erro ao buscar cupons' });
  }
});

app.get('/api/coupons/:code', async (req, res) => {
  try {
    const db = await getDB();
    const coupon = await db.get(
      'SELECT * FROM coupons WHERE code = ? AND active = 1',
      [req.params.code.toUpperCase()]
    );
    
    if (!coupon) {
      return res.status(404).json({ error: 'Cupom não encontrado ou inativo' });
    }
    
    res.json({ ...coupon, active: Boolean(coupon.active) });
  } catch (error) {
    console.error('Erro ao buscar cupom:', error);
    res.status(500).json({ error: 'Erro ao buscar cupom' });
  }
});

app.post('/api/coupons', async (req, res) => {
  try {
    const db = await getDB();
    const result = await db.run(
      `INSERT INTO coupons (code, discount, expiryDate, usageLimit, usedCount, active, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.body.code.toUpperCase(),
        req.body.discount,
        req.body.expiryDate || null,
        req.body.usageLimit || null,
        0,
        1,
        new Date().toISOString()
      ]
    );

    const newCoupon = await db.get('SELECT * FROM coupons WHERE id = ?', [result.lastID]);
    res.status(201).json({ ...newCoupon, active: Boolean(newCoupon.active) });
  } catch (error) {
    console.error('Erro ao criar cupom:', error);
    res.status(500).json({ error: 'Erro ao criar cupom' });
  }
});

app.put('/api/coupons/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const db = await getDB();
    
    const coupon = await db.get('SELECT * FROM coupons WHERE id = ?', [id]);
    if (!coupon) {
      return res.status(404).json({ error: 'Cupom não encontrado' });
    }

    await db.run(
      `UPDATE coupons SET 
        code = ?, discount = ?, expiryDate = ?, usageLimit = ?, active = ?
       WHERE id = ?`,
      [
        req.body.code !== undefined ? req.body.code.toUpperCase() : coupon.code,
        req.body.discount !== undefined ? req.body.discount : coupon.discount,
        req.body.expiryDate !== undefined ? req.body.expiryDate : coupon.expiryDate,
        req.body.usageLimit !== undefined ? req.body.usageLimit : coupon.usageLimit,
        req.body.active !== undefined ? (req.body.active ? 1 : 0) : coupon.active,
        id
      ]
    );

    const updatedCoupon = await db.get('SELECT * FROM coupons WHERE id = ?', [id]);
    res.json({ ...updatedCoupon, active: Boolean(updatedCoupon.active) });
  } catch (error) {
    console.error('Erro ao atualizar cupom:', error);
    res.status(500).json({ error: 'Erro ao atualizar cupom' });
  }
});

app.delete('/api/coupons/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const db = await getDB();
    
    await db.run('DELETE FROM coupons WHERE id = ?', [id]);
    res.json({ message: 'Cupom deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar cupom:', error);
    res.status(500).json({ error: 'Erro ao deletar cupom' });
  }
});

// ==================== CARRINHO ====================

app.get('/api/cart/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const db = await getDB();
    
    const cart = await db.get('SELECT * FROM carts WHERE userId = ?', [userId]);
    
    if (!cart) {
      return res.json({});
    }

    const items = await db.all('SELECT * FROM cart_items WHERE cartId = ?', [cart.id]);
    
    // Converter para o formato esperado pelo frontend: { productId: quantity }
    const cartItems = {};
    for (const item of items) {
      cartItems[item.productId] = item.quantity;
    }

    res.json(cartItems);
  } catch (error) {
    console.error('Erro ao buscar carrinho:', error);
    res.status(500).json({ error: 'Erro ao buscar carrinho' });
  }
});

app.post('/api/cart/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const items = req.body.items && typeof req.body.items === 'object' && !Array.isArray(req.body.items)
      ? req.body.items
      : {};
    
    const db = await getDB();
    
    // Buscar ou criar carrinho
    let cart = await db.get('SELECT * FROM carts WHERE userId = ?', [userId]);
    
    if (!cart) {
      const result = await db.run(
        'INSERT INTO carts (userId, updatedAt) VALUES (?, ?)',
        [userId, new Date().toISOString()]
      );
      cart = await db.get('SELECT * FROM carts WHERE id = ?', [result.lastID]);
    } else {
      await db.run(
        'UPDATE carts SET updatedAt = ? WHERE id = ?',
        [new Date().toISOString(), cart.id]
      );
    }

    // Limpar itens existentes
    await db.run('DELETE FROM cart_items WHERE cartId = ?', [cart.id]);

    // Inserir novos itens
    for (const [productId, item] of Object.entries(items)) {
      const quantity = item?.quantity || item || 1; // Garantir que quantity tem um valor
      if (quantity > 0) {
        await db.run(
          'INSERT INTO cart_items (cartId, productId, quantity) VALUES (?, ?, ?)',
          [cart.id, parseInt(productId), parseInt(quantity)]
        );
      }
    }

    res.json({ message: 'Carrinho atualizado com sucesso', items });
  } catch (error) {
    console.error('Erro ao atualizar carrinho:', error);
    res.status(500).json({ error: 'Erro ao atualizar carrinho' });
  }
});

app.delete('/api/cart/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);
    const db = await getDB();
    
    const cart = await db.get('SELECT * FROM carts WHERE userId = ?', [userId]);
    if (cart) {
      await db.run('DELETE FROM cart_items WHERE cartId = ?', [cart.id]);
    }

    res.json({ message: 'Carrinho limpo com sucesso' });
  } catch (error) {
    console.error('Erro ao limpar carrinho:', error);
    res.status(500).json({ error: 'Erro ao limpar carrinho' });
  }
});

// ==================== AUTENTICAÇÃO ====================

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
    
    const db = await getDB();
    const existingUser = await db.get(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?)',
      [email.trim()]
    );
    
    if (existingUser) {
      return res.status(400).json({ error: 'Email já cadastrado' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await db.run(
      `INSERT INTO users (name, email, password, phone, role, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        email.toLowerCase().trim(),
        hashedPassword,
        phone || '',
        'customer',
        new Date().toISOString(),
        new Date().toISOString()
      ]
    );

    const newUser = await db.get('SELECT * FROM users WHERE id = ?', [result.lastID]);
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
    
    const db = await getDB();
    const user = await db.get(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?)',
      [email.trim()]
    );
    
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
    
    const db = await getDB();
    const user = await db.get(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?)',
      [email.trim()]
    );
    
    if (!user) {
      return res.json({ 
        success: true, 
        message: 'Se o email existir, você receberá um código de recuperação' 
      });
    }
    
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    
    // Remover tokens antigos do usuário
    await db.run('DELETE FROM password_resets WHERE userId = ?', [user.id]);
    
    // Criar novo token
    await db.run(
      `INSERT INTO password_resets (userId, token, expiresAt, used, createdAt)
       VALUES (?, ?, ?, ?, ?)`,
      [user.id, resetToken, expiresAt, 0, new Date().toISOString()]
    );
    
    res.json({ 
      success: true, 
      message: 'Código de recuperação gerado',
      resetCode: resetCode,
      token: resetToken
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
    
    const db = await getDB();
    const user = await db.get(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?)',
      [email.trim()]
    );
    
    if (!user) {
      return res.status(400).json({ error: 'Código inválido' });
    }
    
    const reset = await db.get(
      'SELECT * FROM password_resets WHERE userId = ? AND used = 0 ORDER BY createdAt DESC LIMIT 1',
      [user.id]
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
    
    const db = await getDB();
    const user = await db.get(
      'SELECT * FROM users WHERE LOWER(email) = LOWER(?)',
      [email.trim()]
    );
    
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    const reset = await db.get(
      'SELECT * FROM password_resets WHERE userId = ? AND token = ? AND used = 0',
      [user.id, token]
    );
    
    if (!reset) {
      return res.status(400).json({ error: 'Token inválido' });
    }
    
    if (new Date(reset.expiresAt) < new Date()) {
      return res.status(400).json({ error: 'Token expirado. Solicite um novo código' });
    }
    
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await db.run(
      'UPDATE users SET password = ?, updatedAt = ? WHERE id = ?',
      [hashedPassword, new Date().toISOString(), user.id]
    );
    
    // Marcar token como usado
    await db.run('UPDATE password_resets SET used = 1 WHERE id = ?', [reset.id]);
    
    res.json({ success: true, message: 'Senha alterada com sucesso' });
  } catch (error) {
    console.error('Erro ao redefinir senha:', error);
    res.status(500).json({ error: 'Erro ao redefinir senha' });
  }
});

// ==================== USUÁRIOS ====================

app.put('/api/users/update', async (req, res) => {
  try {
    const { userId, ...updateData } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'ID do usuário é obrigatório' });
    }
    
    const db = await getDB();
    const user = await db.get('SELECT * FROM users WHERE id = ?', [parseInt(userId)]);
    
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    if (updateData.email && updateData.email !== user.email) {
      const emailExists = await db.get(
        'SELECT * FROM users WHERE LOWER(email) = LOWER(?) AND id != ?',
        [updateData.email.trim(), parseInt(userId)]
      );
      
      if (emailExists) {
        return res.status(400).json({ error: 'Este email já está em uso' });
      }
    }

    await db.run(
      `UPDATE users SET 
        name = ?, email = ?, phone = ?, cpf = ?, birthdate = ?, profileImage = ?, updatedAt = ?
       WHERE id = ?`,
      [
        updateData.name !== undefined ? updateData.name : user.name,
        updateData.email !== undefined ? updateData.email.toLowerCase().trim() : user.email,
        updateData.phone !== undefined ? updateData.phone : user.phone,
        updateData.cpf !== undefined ? updateData.cpf : user.cpf,
        updateData.birthdate !== undefined ? updateData.birthdate : user.birthdate,
        updateData.profileImage !== undefined ? updateData.profileImage : user.profileImage,
        new Date().toISOString(),
        parseInt(userId)
      ]
    );
    
    const updatedUser = await db.get('SELECT * FROM users WHERE id = ?', [parseInt(userId)]);
    const { password: _, ...userWithoutPassword } = updatedUser;
    
    res.json({ success: true, user: userWithoutPassword });
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    res.status(500).json({ error: 'Erro ao atualizar dados do usuário' });
  }
});

app.post('/api/users/change-password', async (req, res) => {
  try {
    const { userId, currentPassword, newPassword } = req.body;
    
    if (!userId || !currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'A nova senha deve ter pelo menos 6 caracteres' });
    }
    
    const db = await getDB();
    const user = await db.get('SELECT * FROM users WHERE id = ?', [parseInt(userId)]);
    
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    const validPassword = await bcrypt.compare(currentPassword, user.password);
    
    if (!validPassword) {
      return res.status(401).json({ error: 'Senha atual incorreta' });
    }
    
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await db.run(
      'UPDATE users SET password = ?, updatedAt = ? WHERE id = ?',
      [hashedPassword, new Date().toISOString(), parseInt(userId)]
    );
    
    res.json({ success: true, message: 'Senha alterada com sucesso' });
  } catch (error) {
    console.error('Erro ao alterar senha:', error);
    res.status(500).json({ error: 'Erro ao alterar senha' });
  }
});

// ==================== SERVIDOR ====================

async function startServer() {
  try {
    await initDB();
    
    app.listen(PORT, () => {
      console.log(`\n✅ Servidor rodando em http://localhost:${PORT}`);
      console.log(`📦 API de produtos: http://localhost:${PORT}/api/products`);
      console.log(`📋 API de pedidos: http://localhost:${PORT}/api/orders`);
      console.log(`🎫 API de cupons: http://localhost:${PORT}/api/coupons`);
      console.log(`🔐 API de autenticação: http://localhost:${PORT}/api/auth`);
      console.log(`🛒 API de carrinho: http://localhost:${PORT}/api/cart`);
      console.log(`\n🗄️  Usando banco de dados SQLite\n`);
    });
  } catch (error) {
    console.error('❌ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
}

app.use((req, res) => {
  res.status(404).json({ 
    error: 'Rota não encontrada',
    status: 404,
    path: req.path 
  });
});

app.use((err, req, res, _next) => {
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
