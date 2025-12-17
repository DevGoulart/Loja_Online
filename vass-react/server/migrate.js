import { initDB } from './database.js';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function migrateData() {
  try {
    console.log('🚀 Iniciando migração de dados JSON para SQLite...\n');

    const db = await initDB();

    // Ler dados JSON
    const usersData = JSON.parse(await fs.readFile(join(__dirname, 'data', 'users.json'), 'utf-8'));
    const productsData = JSON.parse(await fs.readFile(join(__dirname, 'data', 'products.json'), 'utf-8'));
    const cartsData = JSON.parse(await fs.readFile(join(__dirname, 'data', 'carts.json'), 'utf-8'));
    const ordersData = JSON.parse(await fs.readFile(join(__dirname, 'data', 'orders.json'), 'utf-8'));
    const couponsData = JSON.parse(await fs.readFile(join(__dirname, 'data', 'coupons.json'), 'utf-8'));
    const passwordResetsData = JSON.parse(await fs.readFile(join(__dirname, 'data', 'password_resets.json'), 'utf-8'));

    console.log('📄 Dados JSON carregados com sucesso!');

    // Limpar tabelas existentes
    await db.run('DELETE FROM password_resets');
    await db.run('DELETE FROM order_items');
    await db.run('DELETE FROM orders');
    await db.run('DELETE FROM cart_items');
    await db.run('DELETE FROM carts');
    await db.run('DELETE FROM product_videos');
    await db.run('DELETE FROM product_images');
    await db.run('DELETE FROM products');
    await db.run('DELETE FROM coupons');
    await db.run('DELETE FROM users');

    console.log('🗑️  Tabelas limpas!');

    // Migrar usuários
    console.log('\n👤 Migrando usuários...');
    for (const user of usersData) {
      await db.run(
        `INSERT INTO users (id, email, password, name, role, phone, cpf, birthdate, profileImage, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [user.id, user.email, user.password, user.name, user.role, user.phone || '', 
         user.cpf || '', user.birthdate || '', user.profileImage || '', user.createdAt, user.updatedAt]
      );
    }
    console.log(`   ✓ ${usersData.length} usuários migrados`);

    // Migrar produtos
    console.log('\n📦 Migrando produtos...');
    for (const product of productsData) {
      // Inserir produto
      const result = await db.run(
        `INSERT INTO products (id, name, description, price, image, category, stock, featured, discount, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [product.id, product.name, product.description, product.price, product.image, 
         product.category, product.stock, product.featured ? 1 : 0, product.discount || 0, 
         product.createdAt, product.updatedAt]
      );

      // Migrar imagens do produto
      if (product.images && typeof product.images === 'object') {
        const imageEntries = Object.entries(product.images);
        for (const [index, imageUrl] of imageEntries) {
          await db.run(
            'INSERT INTO product_images (productId, imageUrl, displayOrder) VALUES (?, ?, ?)',
            [product.id, imageUrl, parseInt(index)]
          );
        }
      }

      // Migrar vídeos do produto
      if (product.videos && typeof product.videos === 'object') {
        const videoEntries = Object.entries(product.videos);
        for (const [index, videoUrl] of videoEntries) {
          await db.run(
            'INSERT INTO product_videos (productId, videoUrl, displayOrder) VALUES (?, ?, ?)',
            [product.id, videoUrl, parseInt(index)]
          );
        }
      }
    }
    console.log(`   ✓ ${productsData.length} produtos migrados`);

    // Migrar carrinhos
    console.log('\n🛒 Migrando carrinhos...');
    for (const cart of cartsData) {
      const result = await db.run(
        'INSERT INTO carts (userId, updatedAt) VALUES (?, ?)',
        [cart.userId, cart.updatedAt]
      );

      // Migrar itens do carrinho
      if (cart.items && typeof cart.items === 'object') {
        for (const [productId, item] of Object.entries(cart.items)) {
          await db.run(
            'INSERT INTO cart_items (cartId, productId, quantity) VALUES (?, ?, ?)',
            [result.lastID, parseInt(productId), item.quantity]
          );
        }
      }
    }
    console.log(`   ✓ ${cartsData.length} carrinhos migrados`);

    // Migrar pedidos
    if (ordersData.length > 0) {
      console.log('\n📋 Migrando pedidos...');
      for (const order of ordersData) {
        const result = await db.run(
          `INSERT INTO orders (id, userId, total, status, paymentMethod, shippingAddress, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [order.id, order.userId, order.total, order.status, order.paymentMethod, 
           JSON.stringify(order.shippingAddress), order.createdAt, order.updatedAt]
        );

        // Migrar itens do pedido
        if (order.items && Array.isArray(order.items)) {
          for (const item of order.items) {
            await db.run(
              `INSERT INTO order_items (orderId, productId, productName, quantity, price)
               VALUES (?, ?, ?, ?, ?)`,
              [order.id, item.productId, item.productName, item.quantity, item.price]
            );
          }
        }
      }
      console.log(`   ✓ ${ordersData.length} pedidos migrados`);
    }

    // Migrar cupons
    if (couponsData.length > 0) {
      console.log('\n🎫 Migrando cupons...');
      for (const coupon of couponsData) {
        await db.run(
          `INSERT INTO coupons (id, code, discount, expiryDate, usageLimit, usedCount, active, createdAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [coupon.id, coupon.code, coupon.discount, coupon.expiryDate, 
           coupon.usageLimit, coupon.usedCount || 0, coupon.active ? 1 : 0, coupon.createdAt]
        );
      }
      console.log(`   ✓ ${couponsData.length} cupons migrados`);
    }

    // Migrar recuperações de senha
    if (passwordResetsData.length > 0) {
      console.log('\n🔑 Migrando recuperações de senha...');
      for (const reset of passwordResetsData) {
        await db.run(
          `INSERT INTO password_resets (id, userId, token, expiresAt, used, createdAt)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [reset.id, reset.userId, reset.token, reset.expiresAt, 
           reset.used ? 1 : 0, reset.createdAt]
        );
      }
      console.log(`   ✓ ${passwordResetsData.length} recuperações de senha migradas`);
    }

    console.log('\n✅ Migração concluída com sucesso!');
    console.log('📊 Resumo:');
    console.log(`   - ${usersData.length} usuários`);
    console.log(`   - ${productsData.length} produtos`);
    console.log(`   - ${cartsData.length} carrinhos`);
    console.log(`   - ${ordersData.length} pedidos`);
    console.log(`   - ${couponsData.length} cupons`);
    console.log(`   - ${passwordResetsData.length} recuperações de senha`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erro na migração:', error);
    process.exit(1);
  }
}

migrateData();
