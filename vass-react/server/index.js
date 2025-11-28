import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const DATA_DIR = join(__dirname, 'data');
const PRODUCTS_FILE = join(DATA_DIR, 'products.json');
const ORDERS_FILE = join(DATA_DIR, 'orders.json');
const COUPONS_FILE = join(DATA_DIR, 'coupons.json');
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
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar produtos' });
  }
});
app.get('/api/products/:id', async (req, res) => {
  try {
    const products = await readJSON(PRODUCTS_FILE, []);
    const product = products.find(p => p.id === parseInt(req.params.id));
    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar produto' });
  }
});
app.post('/api/products', async (req, res) => {
  try {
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
    res.status(500).json({ error: 'Erro ao criar produto' });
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
    const products = await readJSON(PRODUCTS_FILE, []);
    const filteredProducts = products.filter(p => p.id !== parseInt(req.params.id)); 
    if (products.length === filteredProducts.length) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    await writeJSON(PRODUCTS_FILE, filteredProducts);
    res.json({ message: 'Produto removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover produto' });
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
    const orders = await readJSON(ORDERS_FILE, []);
    const products = await readJSON(PRODUCTS_FILE, []);
    
    const newOrder = {
      id: orders.length > 0 ? Math.max(...orders.map(o => o.id)) + 1 : 1,
      ...req.body,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    
    // Atualizar estoque dos produtos
    for (const item of req.body.items) {
      const productIndex = products.findIndex(p => p.id === item.productId);
      if (productIndex !== -1) {
        products[productIndex].stock = Math.max(0, products[productIndex].stock - item.quantity);
      }
    }
    await writeJSON(PRODUCTS_FILE, products);
    
    orders.push(newOrder);
    await writeJSON(ORDERS_FILE, orders);

    // Se um cupom foi usado, incrementar o contador e desativar se atingir o limite
    if (req.body.coupon) {
      const coupons = await readJSON(COUPONS_FILE, []);
      const couponIndex = coupons.findIndex(c => c.code === req.body.coupon);
      
      if (couponIndex !== -1) {
        coupons[couponIndex].usedCount = (coupons[couponIndex].usedCount || 0) + 1;
        
        // Desativar cupom se atingiu o limite
        if (coupons[couponIndex].usageLimit && 
            coupons[couponIndex].usedCount >= coupons[couponIndex].usageLimit) {
          coupons[couponIndex].active = false;
        }
        
        await writeJSON(COUPONS_FILE, coupons);
      }
    }

    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao criar pedido' });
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

// Cupons routes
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

async function startServer() {
  await ensureDataDir();
  app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    console.log(`📦 API de produtos: http://localhost:${PORT}/api/products`);
    console.log(`📋 API de pedidos: http://localhost:${PORT}/api/orders`);
    console.log(`🎟️ API de cupons: http://localhost:${PORT}/api/coupons`);
  });
}
startServer();